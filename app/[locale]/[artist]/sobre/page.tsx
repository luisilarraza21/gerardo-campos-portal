/**
 * Alias 301 — antes la sección se llamaba /sobre (PROJECT.md original).
 * Tras ADDENDUM_01 pasa a /historia. Mantenemos /sobre como redirect
 * permanente para no romper links viejos.
 */
import { permanentRedirect } from "next/navigation";

export default async function SobreAlias({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist } = await params;
  permanentRedirect(`/${locale}/${artist}/historia`);
}
