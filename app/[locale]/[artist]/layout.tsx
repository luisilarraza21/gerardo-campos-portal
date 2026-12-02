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
  return {
    title: { default: artist.name, template: `%s · ${artist.name}` },
    description: tagline ?? undefined,
    openGraph: {
      title: artist.name,
      description: tagline ?? undefined,
      type: "website",
      locale,
    },
  };
}
