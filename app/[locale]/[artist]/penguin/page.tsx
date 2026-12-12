/**
 * PENGUIN — la colección dentro del portal (pedido de Gerardo, 2026-12-07).
 *
 * El estudio pone el marco (entrada, ventana, muestrario, cierre) con su
 * identidad (BRAND.md). Dentro de la ventana corre el sitio de Penguin con su
 * propia estética de sub-marca, desde la copia del portal (public/pel):
 * solicitudes a /admin/penguin; obras leídas del sitio de Rafael.
 *
 * La versión anterior (manual de marca: logotipo, isotipo, ritual…) queda en el
 * historial de git, tag `v1-original`.
 */
import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import { getArtistBySlug, getArtistWorks } from "@/lib/public/artist-data";
import { Link } from "@/lib/i18n/navigation";
import { PenguinWindow } from "@/components/public/penguin-window";
import {
  getLiveObras,
  PEL_EDITION_SIZE,
  type LiveObra,
} from "@/lib/public/pel-live";

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

export default async function PenguinPage({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  const t = await getTranslations("penguin");
  const [obras, works] = await Promise.all([getLiveObras(), getArtistWorks(artist.id)]);
  // La foto que publica el sitio de Penguin es una miniatura (~180×240) y se
  // ve pixelada en la tarjeta. Si la misma pieza está cargada en el portal
  // (mismo título), se usa su foto en alta, que ya viene con fondo infinito.
  const hiRes = new Map(
    works
      .filter((w) => w.primary_image_url)
      .map((w) => [normTitle(w.title_es), w.primary_image_url as string]),
  );
  const count = {
    love: obras.filter((o) => o.collection === "love").length,
    summer: obras.filter((o) => o.collection === "summer").length,
  };

  const surfaceLabel = (s: string | null) =>
    s === "satin" || s === "gloss" || s === "matte" ? t(`surface.${s}`) : null;

  return (
    <div className="bg-gce-structure">
      <h1 className="sr-only">Penguin Endless Love · Endless Summer</h1>

      {/* PENGUIN — a todo el ancho, bajo la doble cabecera (estudio + barra de Penguin) */}
      <section>
        <PenguinWindow
          locale={locale}
          labels={{
            love: "Endless Love",
            summer: "Endless Summer",
            island: t("window.island"),
            collections: t("window.collections"),
            sections: t("window.sections"),
            fullscreen: t("window.fullscreen"),
            frameTitle: t("window.frameTitle"),
            islandTitle: t("window.islandTitle"),
            links: [
              { id: "promesa", label: t("window.links.promise") },
              { id: "coleccion", label: t("window.links.collection") },
              { id: "despertar", label: t("window.links.awaken") },
              { id: "proceso", label: t("window.links.process") },
              { id: "merch", label: "Merch" },
              { id: "preguntas", label: t("window.links.faq") },
            ],
          }}
        />
      </section>

      {/* COLECCIÓN VIVA — muestrario de piezas con custodio */}
      <section id="coleccion-viva" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-20 sm:pt-28">
        <div className="flex flex-wrap gap-8">
          <div className="display w-24 shrink-0 border-t-[3px] border-gce-accent pt-3 text-6xl text-gce-accent">
            02
          </div>
          <div className="min-w-0 flex-[999_1_520px] space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
              <div className="space-y-3.5">
                <div className="eyebrow text-gce-concrete">{t("live.eyebrow")}</div>
                <h2 className="display text-4xl text-gce-canvas sm:text-6xl">
                  {t("live.titleA")} <span className="text-gce-accent">{t("live.titleB")}</span>
                </h2>
                <p className="max-w-[56ch] text-gce-canvas">{t("live.lead")}</p>
              </div>
              <div className="eyebrow flex flex-wrap gap-3 text-gce-canvas">
                <span className="rounded-full border border-gce-concrete/35 px-4 py-2.5">
                  Love <span className="text-gce-accent">{pad(count.love)} / {PEL_EDITION_SIZE}</span>
                </span>
                <span className="rounded-full border border-gce-concrete/35 px-4 py-2.5">
                  Summer <span className="text-gce-accent">{pad(count.summer)} / {PEL_EDITION_SIZE}</span>
                </span>
              </div>
            </div>

            <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
              {obras.map((o) => (
                <ObraCard
                  key={o.id}
                  obra={o}
                  t={t}
                  surface={surfaceLabel(o.surface)}
                  hiResPhoto={hiRes.get(normTitle(o.title)) ?? null}
                />
              ))}
              <NextSlot serial={`PEL-${pad(count.love + 1, 4)}`} collection="Endless Love" t={t} />
              <NextSlot serial={`PES-${pad(count.summer + 1, 4)}`} collection="Endless Summer" t={t} />
            </ul>
          </div>
        </div>
      </section>

      {/* CIERRE */}
      <section className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-8 px-4 py-24 sm:py-28">
        <div className="space-y-4">
          <div className="eyebrow text-gce-concrete">{t("closing.eyebrow")}</div>
          <h2 className="display text-4xl text-gce-canvas sm:text-6xl">
            {t("closing.titleA")} <span className="text-gce-accent">{t("closing.titleB")}</span>
          </h2>
        </div>
        <Link
          href={`/${slug}/contacto`}
          className="display inline-flex h-14 items-center bg-gce-accent px-8 text-2xl text-gce-structure transition hover:bg-gce-canvas gce-badge"
        >
          {t("closing.cta")}
        </Link>
      </section>
    </div>
  );
}

type T = Awaited<ReturnType<typeof getTranslations<"penguin">>>;

/** Título comparable: sin acentos, minúsculas, solo letras y números. */
function normTitle(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function ObraCard({
  obra,
  t,
  surface,
  hiResPhoto,
}: {
  obra: LiveObra;
  t: T;
  surface: string | null;
  hiResPhoto: string | null;
}) {
  const meta = [obra.sizeCm ? `${obra.sizeCm} cm` : null, surface, obra.year].filter(Boolean).join(" · ");
  return (
    <li className="flex flex-col overflow-hidden border border-gce-concrete/35 bg-[#162029] gce-badge">
      {hiResPhoto ? (
        // Foto en alta del portal, sobre su fondo blanco infinito: se ve
        // completa (contain) y el blanco del marco continúa el de la foto.
        <div className="relative h-[300px] w-full bg-white">
          <Image
            src={hiResPhoto}
            alt={obra.title}
            fill
            sizes="(min-width: 640px) 320px, 100vw"
            className="object-contain p-3"
          />
        </div>
      ) : (
        obra.photo && (
          <div className="relative h-[300px] w-full">
            <Image src={obra.photo} alt={obra.title} fill unoptimized sizes="320px" className="object-cover" />
          </div>
        )
      )}
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="eyebrow text-gce-accent">
          {obra.serial ?? "—"} · {obra.baptised ? t("live.active") : t("live.awakening")}
        </div>
        <h3 className="display text-2xl leading-tight text-gce-canvas">{obra.name ?? obra.title}</h3>
        {obra.name && <p className="text-sm text-gce-concrete">{obra.title}</p>}
        {meta && <p className="text-sm text-gce-concrete">{meta}</p>}
        {obra.technique && <p className="text-sm text-gce-concrete">{obra.technique}</p>}
        <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
          {obra.certificateUrl ? (
            <a
              href={obra.certificateUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-gce-accent px-4 py-2.5 text-sm font-bold text-gce-structure transition hover:bg-gce-canvas gce-badge"
            >
              {t("live.certificate")}
            </a>
          ) : (
            <p className="w-full text-sm text-gce-concrete">{t("live.awaitingBaptism")}</p>
          )}
          <a
            href="#isla"
            className="border border-gce-concrete/35 px-4 py-2.5 text-sm text-gce-canvas transition hover:border-gce-accent"
          >
            {t("live.inIsland")}
          </a>
        </div>
      </div>
    </li>
  );
}

function NextSlot({ serial, collection, t }: { serial: string; collection: string; t: T }) {
  return (
    <li className="flex min-h-[160px] flex-col justify-between border border-dashed sm:min-h-[300px] border-gce-concrete/35 p-5 gce-badge">
      <span className="display text-6xl text-gce-concrete/40">{serial.slice(-2)}</span>
      <div className="space-y-1.5">
        <div className="eyebrow text-gce-concrete">
          {serial} · {t("live.pending")}
        </div>
        <p className="text-sm text-gce-concrete">
          {collection} · {t("live.available")}
        </p>
      </div>
    </li>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return { title: "—" };
  return {
    title: "Penguin Endless Love · Hecho para permanecer",
    description:
      locale === "en"
        ? "Limited edition sculptural collection by Gerardo Campos. Made to last."
        : "Colección escultórica en edición limitada de Gerardo Campos. Hecho para permanecer.",
  };
}
