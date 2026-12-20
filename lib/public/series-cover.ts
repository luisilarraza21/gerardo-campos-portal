/**
 * Portadilla de una serie (pedido del 03/12/2026).
 * Las series sin obra de portada tenían cargado un patrón gráfico de la marca
 * (`/brand/gerardo-campos/instagram/HD-0N`). Una obra real de la serie manda
 * sobre ese patrón; una portada que sea foto de obra se respeta siempre.
 */
const BRAND_PATTERN_PREFIX = "/brand/gerardo-campos/instagram/";

type CoverWork = {
  collection_id: string | null;
  primary_image_url: string | null;
};

/** Primera obra con foto de cada serie (las obras llegan de la más reciente a la más antigua). */
export function firstWorkImageBySeries(works: CoverWork[]) {
  const map = new Map<string, string>();
  for (const w of works) {
    if (w.collection_id && w.primary_image_url && !map.has(w.collection_id)) {
      map.set(w.collection_id, w.primary_image_url);
    }
  }
  return map;
}

/** Devuelve la imagen a mostrar y si es una obra de respaldo (hoy todas se encuadran igual, `object-cover`). */
export function seriesCover(
  coverImageUrl: string | null,
  workImage: string | undefined,
): { src: string | null; isWork: boolean } {
  const isPattern = coverImageUrl?.startsWith(BRAND_PATTERN_PREFIX) ?? false;
  if (coverImageUrl && !isPattern) return { src: coverImageUrl, isWork: false };
  if (workImage) return { src: workImage, isWork: true };
  return { src: coverImageUrl, isWork: false };
}
