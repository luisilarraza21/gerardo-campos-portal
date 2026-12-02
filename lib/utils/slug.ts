/**
 * Convierte un texto en slug URL-safe.
 * "Penguin Endless Love" -> "penguin-endless-love"
 * "Acción en Caracas"   -> "accion-en-caracas"
 */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // remove diacritics
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}
