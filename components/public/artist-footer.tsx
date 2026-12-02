"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { PENGUIN_SHOP_URL } from "@/lib/public/penguin-links";
import { NewsletterForm } from "./newsletter-form";

export function ArtistFooter({
  artistSlug,
  artistName,
  instagram,
  email,
}: {
  artistSlug: string;
  artistName: string;
  instagram?: string | null;
  email?: string | null;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("footer");
  const tNews = useTranslations("newsletter");
  const isGerardo = artistSlug === "gerardo-campos";

  return (
    <footer className="relative mt-24 overflow-hidden border-t-4 border-teal bg-ink text-bone">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <nav className="mb-10 flex flex-wrap gap-x-6 gap-y-3 border-b border-bone/15 pb-8 text-xs font-semibold uppercase tracking-[0.18em] text-bone/80">
          {[
            ["tienda", locale === "en" ? "Collect" : "Coleccionar"],
            ["eventos", "Agenda"],
            ["contacto", locale === "en" ? "Contact" : "Contacto"],
          ].map(([path, label]) =>
            // En la página de Penguin, "Coleccionar" lleva a su propio sitio.
            path === "tienda" && pathname.endsWith("/penguin") ? (
              <a key={path} href={PENGUIN_SHOP_URL} target="_blank" rel="noreferrer" className="transition hover:text-teal">
                {label}
              </a>
            ) : (
              <Link key={path} href={`/${artistSlug}/${path}`} className="transition hover:text-teal">
                {label}
              </Link>
            ),
          )}
          {isGerardo && (
            <a
              href="/brand/gerardo-campos/catalogo-gerardo-campos-estudio.pdf"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-teal"
            >
              {locale === "en" ? "Catalog (PDF)" : "Catálogo (PDF)"}
            </a>
          )}
        </nav>
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            {isGerardo ? (
              <Image
                src="/brand/gerardo-campos/logo-horizontal-white.png"
                alt={artistName}
                width={200}
                height={200}
                className="h-12 w-auto sm:h-14"
              />
            ) : (
              <div className="display text-3xl text-bone">{artistName}</div>
            )}
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-bone/55">
              SUEÑOS, INGENIERÍA Y ARTE CONTEMPORÁNEO.
            </p>
            <p className="mt-6 text-[10px] uppercase tracking-[0.18em] text-bone/35">
              {t("poweredBy")}{" "}
              <span className="font-medium text-bone/60">
                Innova · Art Passport
              </span>
            </p>
          </div>

          <div>
            <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-teal">
              Contacto
            </div>
            <div className="flex flex-col gap-2 text-sm">
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="text-bone/80 transition hover:text-teal"
                >
                  {email}
                </a>
              )}
              {instagram && (
                <a
                  href={`https://instagram.com/${instagram.replace(/^@/, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-bone/80 transition hover:text-teal"
                >
                  {instagram}
                </a>
              )}
            </div>
          </div>

          <div>
            <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-teal">
              {tNews("title")}
            </div>
            <p className="mb-3 text-sm text-bone/70">{tNews("subtitle")}</p>
            <NewsletterForm artistSlug={artistSlug} />
          </div>
        </div>
      </div>
    </footer>
  );
}

