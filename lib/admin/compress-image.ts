/**
 * Reduce una foto en el navegador antes de mandarla al servidor.
 *
 * Por qué existe: las Server Actions viajan como una sola petición y Vercel
 * rechaza cualquier petición de más de 4,5 MB con 413 FUNCTION_PAYLOAD_TOO_LARGE
 * (el `bodySizeLimit` de next.config.ts NO lo sube). Con foto principal + galería
 * de fotos de cámara (varios MB c/u) el guardado de una obra se caía.
 *
 * Solo corre en el cliente (usa createImageBitmap + canvas). Si algo falla
 * (formato no decodificable, canvas bloqueado) devuelve el archivo original.
 */

/**
 * Niveles de reducción, de mejor a menor calidad. Se usa el primero que haga
 * caber todas las fotos de la petición (lado largo máximo en px; las fichas
 * públicas se muestran a ≤ ~1400 px, así que hasta el último sobra para web).
 */
export const COMPRESSION_LEVELS = [
  { maxSide: 2000, quality: 0.85 },
  { maxSide: 1600, quality: 0.78 },
  { maxSide: 1280, quality: 0.7 },
] as const;

export type CompressionLevel = (typeof COMPRESSION_LEVELS)[number];

/** Por debajo de este peso y del lado máximo no se toca el archivo. */
const SKIP_BELOW_BYTES = 600 * 1024;

export async function compressImage(
  file: File,
  { maxSide, quality }: CompressionLevel = COMPRESSION_LEVELS[0],
): Promise<File> {
  if (file.size === 0 || !file.type.startsWith("image/")) return file;

  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });
    const { width, height } = bitmap;
    const scale = Math.min(1, maxSide / Math.max(width, height));

    if (scale === 1 && file.size <= SKIP_BELOW_BYTES) {
      bitmap.close();
      return file;
    }

    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );
    // Si el navegador no soporta webp devuelve PNG (más pesado): no sirve.
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) {
      return file;
    }

    const base = file.name.replace(/\.[^.]+$/, "") || "foto";
    return new File([blob], `${base}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

/** Tope que dejamos pasar por petición (Vercel corta en 4,5 MB; margen para los campos de texto). */
export const MAX_REQUEST_BYTES = 3 * 1024 * 1024;

export const formatMB = (bytes: number) =>
  `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
