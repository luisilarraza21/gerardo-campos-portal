/**
 * Layout del sitio público del artista.
 * Carga el artist por slug y lo pasa a nav/footer.
 */
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getArtistBySlug } from "@/lib/public/artist-data";
import { ArtistNav } from "@/components/public/artist-nav";
import { ArtistFooter } from "@/components/public/artist-footer";
import { InstallPwaBanner } from "@/components/public/install-pwa-banner";
import { routing } from "@/lib/i18n/routing";
import { hasLocale } from "next-intl";

export default async function ArtistLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  return (
    <>
      <ArtistNav artistName={artist.name} />
      {children}
      <ArtistFooter
        artistSlug={artist.slug}
        artistName={artist.name}
        instagram={artist.instagram}
        email={artist.email}
      />
      <InstallPwaBanner />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  const artist = await getArtistBySlug(slug);
  if (!artist) return { title: "—" };

  const tagline = locale === "en" ? artist.tagline_en : artist.tagline_es;
  // El lema solo ("Creando para el futuro") no describe el sitio en buscadores
  // ni al compartir el enlace: Gerardo lleva una descripción completa.
  const description =
    slug === "gerardo-campos"
      ? locale === "en"
        ? "Gerardo Campos, contemporary visual artist from Caracas: paintings, sculptures and large-scale murals between street art and neo pop. Certified original work, brand collaborations and live art."
        : "Gerardo Campos, artista visual contemporáneo de Caracas: lienzos, esculturas y murales de gran formato entre el street art y el neo pop. Obra original certificada, colaboraciones con marcas y arte en vivo."
      : (tagline ?? undefined);
  return {
    title: { default: artist.name, template: `%s · ${artist.name}` },
    description,
    openGraph: {
      title: artist.name,
      description,
      type: "website",
      locale,
    },
  };
}
