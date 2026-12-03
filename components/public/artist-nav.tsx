"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

export function ArtistNav({ artistName }: { artistName: string }) {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams<{ artist: string }>();
  const artistSlug = params?.artist;
  const [open, setOpen] = useState(false);

  const otherLocale = locale === "es" ? "en" : "es";
  const isGerardo = artistSlug === "gerardo-campos";
  // Cinco puertas (plan del 11/2026). Lo demás vive en el pie.
  const items = [
    { href: `/${artistSlug}/colecciones`, label: t("work") },
    ...(isGerardo
      ? [{ href: `/${artistSlug}/penguin`, label: "Penguin" }]
      : []),
    { href: `/${artistSlug}/historia`, label: t("atelier") },
    { href: `/${artistSlug}/trabajos`, label: t("forBrands") },
    { href: `/${artistSlug}/eventos`, label: t("experiences") },
  ];
  // En la ficha de una obra, "Consultar" lleva la pieza ya cargada.
  const workSlug = pathname.match(/\/obra\/([^/]+)/)?.[1];
  const consultHref = workSlug
    ? `/${artistSlug}/contacto?work=${workSlug}`
    : `/${artistSlug}/contacto`;

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href={`/${artistSlug}`} className="flex shrink-0 items-center gap-2.5">
          {isGerardo ? (
            <Image
              src="/brand/gerardo-campos/logo-horizontal-white.png"
              alt={artistName}
              width={160}
              height={160}
              priority
              className="h-10 w-auto sm:h-12"
            />
          ) : (
            <span className="display text-xl tracking-tight text-bone">
              {artistName}
            </span>
          )}
        </Link>

        {/* Desktop */}
        <nav className="hidden items-center gap-1 lg:flex">
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium uppercase tracking-wider transition",
                  active
                    ? "bg-teal text-primary-foreground shadow-sm"
                    : "text-bone/80 hover:bg-teal-soft hover:text-teal-deep",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href={consultHref}
            className="ml-3 inline-flex h-9 items-center bg-gce-accent px-4 text-sm font-bold uppercase tracking-wider text-gce-structure transition hover:bg-gce-canvas gce-badge"
          >
            {t("consult")}
          </Link>
          <Link
            href={pathname}
            locale={otherLocale}
            aria-label={otherLocale === "en" ? "English" : "Español"}
            lang={otherLocale}
            className="ml-2 rounded-full border border-teal/40 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-deep hover:border-teal hover:bg-teal-soft"
          >
            {otherLocale}
          </Link>
        </nav>

        {/* Mobile: consultar siempre a mano + menú */}
        <div className="flex items-center gap-2 lg:hidden">
        <Link
          href={consultHref}
          className="inline-flex h-9 items-center bg-gce-accent px-3 text-xs font-bold uppercase tracking-wider text-gce-structure gce-badge"
        >
          {t("consult")}
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-md p-2 text-bone"
          aria-label={open ? tCommon("close") : tCommon("menu")}
          aria-expanded={open}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {open ? (
              <path
                d="M6 6l12 12M6 18L18 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="border-t border-border bg-background lg:hidden">
          <div className="mx-auto max-w-6xl px-4 py-3">
            <ul className="space-y-1">
              {items.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "block rounded-lg px-3 py-2 text-sm font-medium uppercase tracking-wider transition",
                        active
                          ? "bg-teal text-primary-foreground"
                          : "text-bone/85 hover:bg-teal-soft hover:text-teal-deep",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href={pathname}
                  locale={otherLocale}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold uppercase tracking-wider text-teal-deep"
                >
                  {otherLocale}
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      )}
    </header>
  );
}
