/**
 * /[locale] (sin artist slug) → redirige al artista default.
 * Sin esto, /es y /en quedan en 404 porque no hay page raíz del locale.
 */
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { routing } from "@/lib/i18n/routing";

export default async function LocaleRoot({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const slug = process.env.NEXT_PUBLIC_DEFAULT_ARTIST_SLUG ?? "gerardo-campos";
  redirect(`/${locale}/${slug}`);
}
