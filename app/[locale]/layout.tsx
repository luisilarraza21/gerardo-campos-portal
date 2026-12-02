/**
 * Layout raíz del sitio público bilingüe.
 * Establece el locale en <html lang> y envuelve los children con NextIntlClientProvider
 * (requerido en next-intl 4 para client components localizados).
 */
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <NextIntlClientProvider>
      <div lang={locale} className="min-h-dvh bg-gce-structure-soft text-bone">
        {children}
      </div>
    </NextIntlClientProvider>
  );
}
