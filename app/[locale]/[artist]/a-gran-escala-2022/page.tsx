import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import { getArtistBySlug } from "@/lib/public/artist-data";
import { Link } from "@/lib/i18n/navigation";

type Obra = {
  slug: string;
  titulo: string;
  tecnica: string;
  medida: string;
  año: string;
  imagen: string;
};

const OBRAS: Obra[] = [
  {
    slug: "monroe-gc",
    titulo: "MONROE GC",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre canvas de algodón tensado en bastidor de pino",
    medida: "1,23 m × 1,67 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/monroe-gc.jpg",
  },
  {
    slug: "the-seven-gc",
    titulo: "THE SEVEN GC",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre canvas de algodón tensado en bastidor de pino — 9 meses de proceso",
    medida: "1,59 m × 1,83 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/the-seven-gc.jpg",
  },
  {
    slug: "creazione-di-adamo-gc",
    titulo: "CREAZIONE DI ADAMO GC",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre canvas de algodón tensado sobre bastidor de pino — 8 meses de proceso",
    medida: "2,83 m × 1,61 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/creazione-di-adamo-gc.jpg",
  },
  {
    slug: "delta-luminoso-gc",
    titulo: "DELTA LUMINOSO GC",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata sobre estructura de madera con incorporación de luz brillante",
    medida: "1,10 m × 1,10 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/delta-luminoso-gc.jpg",
  },
  {
    slug: "collection-skateboard",
    titulo: "COLLECTION SKATEBOARD",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre estructura de madera — 6 meses de proceso",
    medida: "20 cm × 80 cm",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/collection-skateboard.jpg",
  },
  {
    slug: "juguetes-para-adultos-gc",
    titulo: "JUGUETES PARA ADULTOS BY GC",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre estructura de madera con incorporación de luz — 6 meses de proceso",
    medida: "1,10 m × 1,10 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/juguetes-para-adultos-gc.jpg",
  },
  {
    slug: "frida-gc",
    titulo: "FRIDA GC",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre canvas de algodón tensado en bastidor de pino",
    medida: "1,61 m × 1,88 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/frida-gc.jpg",
  },
  {
    slug: "gioconda-gc",
    titulo: "GIOCONDA GC",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre canvas de algodón tensado en bastidor de pino",
    medida: "1,60 m × 2,04 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/gioconda-gc.jpg",
  },
  {
    slug: "el-david-gc",
    titulo: "EL DAVID GC",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre canvas de algodón tensado en bastidor de pino",
    medida: "1,63 m × 2,53 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/el-david-gc.jpg",
  },
  {
    slug: "penguin-1-2-3",
    titulo: "PENGUIN 1, 2, 3!",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre canvas de algodón tensado en bastidor de pino",
    medida: "1,65 m × 2,05 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/penguin-1-2-3.jpg",
  },
  {
    slug: "desayuno-en-tiffanys",
    titulo: "DESAYUNO EN TIFFANY'S",
    tecnica:
      "Plumilla acrílica, hojilla de oro y plata, espátula, spray y pigmentos sobre canvas de algodón tensado en bastidor de pino — 8 meses de proceso",
    medida: "91 cm × 1,62 m",
    año: "2022",
    imagen: "/brand/gerardo-campos/obras-new-age/desayuno-en-tiffanys.jpg",
  },
];

export default async function AGrantEscala2022({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: artistSlug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(artistSlug);
  if (!artist) notFound();

  const isEn = locale === "en";

  const subtitle = isEn
    ? "11 unique works. Gold leaf, acrylic and spray on cotton canvas. A conversation between iconic imagery and abstract visual language."
    : "11 obras únicas. Hojilla de oro, acrílico y spray sobre canvas de algodón. Un diálogo entre la iconografía de referencia y el lenguaje visual abstracto.";

  const tecnicaLabel = isEn ? "TECHNIQUE" : "TÉCNICA";
  const medidaLabel = isEn ? "DIMENSIONS" : "MEDIDAS";
  const añoLabel = isEn ? "YEAR" : "AÑO";
  const piezaUnicaLabel = isEn ? "UNIQUE PIECE" : "PIEZA ÚNICA";
  const backLabel = isEn ? "← BACK" : "← VOLVER";

  return (
    <main className="bg-gce-structure text-gce-canvas">
      {/* HERO */}
      <section className="relative overflow-hidden border-b-2 border-gce-concrete/15">
        <div className="absolute inset-0 pointer-events-none">
          <Image
            src="/brand/gerardo-campos/obras-new-age/el-david-gc.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-[0.07]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-gce-structure/90 via-gce-structure/75 to-gce-structure" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <div className="eyebrow text-gce-accent mb-4">
            GERARDO CAMPOS ESTUDIO · EXPOSICIÓN
          </div>
          <h1 className="display text-6xl text-bone sm:text-8xl lg:text-9xl text-balance leading-none">
            A GRAN
            <br />
            <span className="text-gce-accent">ESCALA</span>
          </h1>
          <div className="display text-3xl text-bone/40 sm:text-5xl mt-2">
            2022
          </div>
          <p className="mt-8 max-w-2xl text-base text-bone/70 leading-relaxed">
            {subtitle}
          </p>
          <div className="mt-10 flex items-baseline gap-4">
            <span className="display text-5xl text-gce-accent">11</span>
            <span className="eyebrow text-bone/60">
              {isEn ? "UNIQUE WORKS" : "OBRAS ÚNICAS"}
            </span>
          </div>
        </div>
      </section>

      {/* GRID CATÁLOGO */}
      <section className="bg-gce-structure-soft">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <div className="grid gap-px bg-gce-concrete/10 border border-gce-concrete/10 sm:grid-cols-2 lg:grid-cols-3">
            {OBRAS.map((obra, i) => (
              <article
                key={obra.slug}
                className="group bg-gce-structure flex flex-col"
              >
                {/* Imagen sobre fondo blanco */}
                <div className="relative bg-[#F9F9F9] overflow-hidden">
                  <div className="relative aspect-[4/5] w-full">
                    <Image
                      src={obra.imagen}
                      alt={obra.titulo}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-contain p-4 transition duration-500 group-hover:scale-[1.02]"
                      priority={i < 3}
                    />
                  </div>
                  {/* Número de pieza */}
                  <div className="absolute top-3 left-3 bg-gce-structure/80 backdrop-blur-sm px-2 py-1">
                    <span className="display text-xs text-gce-accent tracking-[0.2em]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                </div>

                {/* Ficha técnica */}
                <div className="flex flex-col flex-1 p-5 border-t border-gce-concrete/15">
                  <h2 className="display text-xl text-bone leading-tight">
                    {obra.titulo}
                  </h2>

                  <dl className="mt-4 space-y-3 text-xs">
                    <div>
                      <dt className="eyebrow text-gce-accent mb-1">
                        {medidaLabel}
                      </dt>
                      <dd className="text-bone/80 font-medium tracking-wide">
                        {obra.medida}
                      </dd>
                    </div>
                    <div>
                      <dt className="eyebrow text-gce-accent mb-1">
                        {tecnicaLabel}
                      </dt>
                      <dd className="text-bone/65 leading-relaxed">
                        {obra.tecnica}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-gce-concrete/10">
                      <div>
                        <dt className="sr-only">{añoLabel}</dt>
                        <dd className="eyebrow text-bone/50">{obra.año}</dd>
                      </div>
                      <span className="eyebrow text-gce-depth text-[10px]">
                        {piezaUnicaLabel}
                      </span>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER NAV */}
      <section className="bg-gce-structure border-t-2 border-gce-concrete/15">
        <div className="mx-auto max-w-6xl px-4 py-10 flex items-center justify-between gap-4">
          <Link
            href={`/${artistSlug}/colecciones`}
            className="inline-flex h-11 items-center gap-2 border border-gce-canvas/20 px-6 text-xs font-bold uppercase tracking-[0.18em] text-bone/70 hover:border-gce-accent hover:text-gce-accent transition"
          >
            {backLabel}
          </Link>
          <div className="flex items-center gap-3 opacity-60">
            <Image
              src="/brand/gerardo-campos/signature-white.png"
              alt="Gerardo Campos"
              width={1715}
              height={651}
              className="h-10 w-auto"
            />
          </div>
        </div>
      </section>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale } = await params;
  return {
    title:
      locale === "en"
        ? "A Gran Escala 2022 — Gerardo Campos Estudio"
        : "A Gran Escala 2022 — Gerardo Campos Estudio",
    description:
      locale === "en"
        ? "11 unique works by Gerardo Campos Estudio. Gold leaf, acrylic and spray on canvas. Exhibited 2022."
        : "11 obras únicas de Gerardo Campos Estudio. Hojilla de oro, acrílico y spray sobre canvas. Exposición 2022.",
  };
}
