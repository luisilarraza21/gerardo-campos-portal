/**
 * Logos vectoriales de colaboraciones (`public/brand/gerardo-campos/collaborations/*.svg`).
 *
 * `exhibitions.image_url` apunta a WebP opacos en Storage
 * (`.../works/gerardo-campos/collaborations/<slug>.webp`), varios con fondo blanco
 * o transparencia falsa. Mientras la base siga así, si la URL termina en un slug
 * de este mapa se usa el SVG local (transparente) en su lugar. No toca la base.
 *
 * `aspect` = ancho / alto del viewBox; sirve para darles a todos el mismo peso visual.
 */
const COLLAB_LOGOS: Record<string, number> = {
  "art-basel-miami": 2.109,
  bancamiga: 5.066,
  "bodegas-pomar": 1,
  "empresas-polar": 3.973,
  fospuca: 0.876,
  "hard-rock": 1.649,
  marriott: 1.273,
  pepsi: 1,
  polarbox: 6.531,
  relajate: 1.019,
  renaissance: 1.895,
  "ron-cacique": 1.069,
  "ron-carupano": 2.698,
  "rsb-swimwear": 10.07,
  "the-private-collections": 5.332,
};

export type CollabLogo = {
  src: string;
  /** Ancho / alto. `null` si es la imagen remota sin datos de proporción. */
  aspect: number | null;
};

/** SVG local para la URL de Storage si existe; si no, la URL tal cual. */
export function resolveCollabLogo(imageUrl: string | null): CollabLogo | null {
  if (!imageUrl) return null;
  const slug = imageUrl.match(/\/collaborations\/([a-z0-9-]+)\.[a-z0-9]+(?:\?.*)?$/i)?.[1];
  if (slug && slug in COLLAB_LOGOS) {
    return {
      src: `/brand/gerardo-campos/collaborations/${slug}.svg`,
      aspect: COLLAB_LOGOS[slug],
    };
  }
  return { src: imageUrl, aspect: null };
}
