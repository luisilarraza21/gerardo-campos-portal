/**
 * Penguin Endless Love — datos vivos.
 *
 * El ecosistema en producción (chips grabados, certificados, la isla) vive en el
 * sitio de Rafael: penguin-endless-love.vercel.app (repo RalphaL96/penguin-endless-love).
 * Mientras no haya backend, cada obra certificada se publica allí como archivo
 * estático `obras/<id>.json`, listado en `obras/index.json`. Cuando su custodio la
 * bautiza, el archivo gana el campo `penguin`.
 *
 * Esto se lee del lado del servidor (revalida cada 5 min) para el muestrario
 * "Colección viva" de /penguin. Si el sitio no responde, devuelve [] y la página
 * se muestra igual.
 */
import { z } from "zod";

export const PEL_LIVE_ORIGIN = "https://penguin-endless-love.vercel.app";
export const PEL_ISLAND_URL = `${PEL_LIVE_ORIGIN}/mundo.html`;
export const PEL_EDITION_SIZE = 40;

const obraSchema = z.object({
  id: z.string().regex(/^[a-z0-9]{6,24}$/),
  collection: z.enum(["love", "summer"]),
  title: z.string().min(1).max(200),
  size_cm: z.number().positive().optional(),
  surface: z.string().max(20).optional(),
  year: z.string().max(10).optional(),
  technique: z.string().max(300).optional(),
  // Foto de la pieza (data URL JPEG, ~15 KB). La textura 3D no se lee.
  photo: z.string().startsWith("data:image/").max(400_000).optional(),
  serial_fixed: z.string().regex(/^PE[LS]-\d{4}$/).optional(),
  penguin: z
    .object({
      name: z.string().max(80).optional(),
      serial: z.string().regex(/^PE[LS]-\d{4}$/).optional(),
    })
    .passthrough()
    .optional(),
});

export type LiveObra = {
  id: string;
  collection: "love" | "summer";
  serial: string | null;
  title: string;
  sizeCm: number | null;
  surface: string | null;
  year: string | null;
  technique: string | null;
  photo: string | null;
  baptised: boolean;
  name: string | null;
  /** Solo si ya fue bautizada: antes, abrir este enlace permitiría bautizarla. */
  certificateUrl: string | null;
};

const REVALIDATE = 300;

async function fetchJson(path: string): Promise<unknown> {
  const res = await fetch(`${PEL_LIVE_ORIGIN}/${path}`, {
    next: { revalidate: REVALIDATE },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

export async function getLiveObras(): Promise<LiveObra[]> {
  try {
    const ids = z
      .array(z.string().regex(/^[a-z0-9]{6,24}$/))
      .max(200)
      .parse(await fetchJson("obras/index.json"));
    const rows = await Promise.all(
      ids.map(async (id) => {
        try {
          const parsed = obraSchema.safeParse(await fetchJson(`obras/${id}.json`));
          return parsed.success ? parsed.data : null;
        } catch {
          return null;
        }
      }),
    );
    return rows
      .filter((o): o is z.infer<typeof obraSchema> => o !== null)
      .map((o) => {
        const baptised = Boolean(o.penguin);
        return {
          id: o.id,
          collection: o.collection,
          serial: o.serial_fixed ?? o.penguin?.serial ?? null,
          title: o.title.replace(/^PE[LS]\s+/, ""),
          sizeCm: o.size_cm ?? null,
          surface: o.surface ?? null,
          year: o.year ?? null,
          technique: o.technique ?? null,
          photo: o.photo ?? null,
          baptised,
          name: o.penguin?.name ?? null,
          certificateUrl: baptised ? `${PEL_LIVE_ORIGIN}/p.html?o=${o.id}` : null,
        };
      })
      .sort((a, b) => (a.serial ?? "").localeCompare(b.serial ?? ""));
  } catch {
    return [];
  }
}
