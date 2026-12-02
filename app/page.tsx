/**
 * Landing raíz. Por ahora redirige al primer artista (Gerardo) en español.
 * Cuando seamos B2B multi-artist, esto se convierte en la landing del producto
 * Gerardo Campos Estudio.
 */
import { redirect } from "next/navigation";

export default function RootLanding() {
  const slug = process.env.NEXT_PUBLIC_DEFAULT_ARTIST_SLUG ?? "gerardo-campos";
  redirect(`/es/${slug}`);
}
