/**
 * Lista de experiencias reservables del artista.
 * Cada experiencia es un template. El visitante elige una y va al detalle
 * con calendario para reservar fecha + hora.
 */
import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import { getArtistBySlug } from "@/lib/public/artist-data";
import { getArtistExperiences } from "@/lib/public/experiences-data";
import { Link } from "@/lib/i18n/navigation";
import { EXPERIENCE_DISPLAY } from "@/lib/public/experience-display";

// Categoría visual (cover tint + dot). Estrictamente paleta GCE.
// magenta reservado a UN solo uso por pantalla (premium).
const CATEGORY_TINT: Record<string, string> = {
  accent: "bg-gce-accent/15", // taller
  canvas: "bg-gce-canvas/10", // visita
  concrete: "bg-gce-accent/10", // taller alt
  depth: "bg-gce-concrete/15", // standard
};

const CATEGORY_DOT: Record<string, string> = {
  accent: "bg-gce-accent",
  canvas: "bg-gce-canvas/40",
  concrete: "bg-gce-accent",
  depth: "bg-gce-concrete",
};

export default async function ExperiencesList({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  const experiences = await getArtistExperiences(artist.id);
  const isEs = locale === "es";

  const eyebrow = isEs ? "03 · EXPERIENCIAS" : "03 · EXPERIENCES";
  const headline = isEs ? "AGENDA CON EL ESTUDIO" : "BOOK THE STUDIO";
  const lead = isEs
    ? "Experiencias exclusivas, sesiones privadas y arte en vivo. Selecciona una propuesta y consulta las fechas disponibles en nuestro calendario."
    : "Exclusive experiences, private sessions and live art. Choose a proposal and check the available dates in our calendar.";

  // Premium magenta — máximo 1 por pantalla. Marcamos solo el primero con price_usd > 0 más alto.
  let premiumId: string | null = null;
  if (experiences.length > 0) {
    const paid = [...experiences]
      .filter((e) => Number(e.price_usd) > 0)
      .sort((a, b) => Number(b.price_usd) - Number(a.price_usd));
    if (paid.length > 0) premiumId = paid[0].id;
  }

  return (
    <main className="bg-gce-structure text-gce-canvas">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gce-structure">
        <Image
          src="/brand/gerardo-campos/instagram/HD-04.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.15]"
        />
        <div className="absolute inset-0 bg-gce-structure/85" />
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-05.png"
          alt=""
          width={1773}
          height={888}
          className="pointer-events-none absolute -right-8 top-8 z-0 hidden rotate-[8deg] object-contain opacity-50 md:block md:h-44 md:w-44 lg:h-56 lg:w-56 lg:opacity-60"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:py-32">
          <div className="eyebrow text-gce-accent">{eyebrow}</div>
          <h1 className="display mt-4 text-5xl text-bone text-balance sm:text-7xl">
            {headline}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-bone/75 sm:text-lg">
            {lead}
          </p>
        </div>
      </section>

      {/* GRID EXPERIENCIAS */}
      <section className="bg-gce-structure-soft">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          {experiences.length === 0 ? (
            <div className="border-2 border-dashed border-gce-concrete/15 bg-gce-structure p-12 text-center text-sm text-bone/65 gce-badge">
              {isEs
                ? "Aún no hay experiencias publicadas. Vuelve pronto."
                : "No experiences published yet. Come back soon."}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {experiences.map((ex) => {
                const title = isEs ? ex.title_es : (ex.title_en ?? ex.title_es);
                const description = isEs
                  ? ex.description_es
                  : (ex.description_en ?? ex.description_es);
                const isPremium = ex.id === premiumId;
                const disp = EXPERIENCE_DISPLAY[ex.slug];
                const lang = isEs ? "es" : "en";
                const tint = isPremium
                  ? "bg-gce-magenta/15"
                  : (CATEGORY_TINT[ex.color] ?? "bg-gce-accent/15");
                const dot = isPremium
                  ? "bg-gce-magenta"
                  : (CATEGORY_DOT[ex.color] ?? "bg-gce-accent");

                return (
                  <Link
                    key={ex.id}
                    href={`/${slug}/eventos/${ex.slug}`}
                    className="group flex flex-col overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure transition hover:-translate-y-0.5 hover:border-gce-accent gce-badge"
                  >
                    <div className={`relative aspect-[16/9] ${tint}`}>
                      {ex.cover_image_url ? (
                        <Image
                          src={ex.cover_image_url}
                          alt={title}
                          fill
                          sizes="(min-width: 1024px) 50vw, 100vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-end p-6">
                          <span className="inline-flex items-center gap-2 bg-gce-structure/80 px-3 py-1 text-xs uppercase tracking-[0.18em] text-bone/85 backdrop-blur">
                            <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                            {disp ? disp.badge[lang] : `${ex.duration_minutes} min`}
                          </span>
                        </div>
                      )}
                      <span className="absolute right-4 top-4 inline-flex items-center gap-2 bg-gce-structure/85 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-bone/85 backdrop-blur">
                        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                        {disp ? disp.label[lang] : isPremium ? "Premium" : (isEs ? "Estudio" : "Studio")}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-4 p-6">
                      <div>
                        <h2 className="display text-2xl text-bone transition group-hover:text-gce-accent sm:text-3xl">
                          {title}
                        </h2>
                        {description && (
                          <p className="mt-3 text-sm leading-relaxed text-bone/75">
                            {description}
                          </p>
                        )}
                      </div>

                      <dl className="mt-auto grid grid-cols-2 gap-3 border-t-2 border-gce-concrete/15 pt-4">
                        <div>
                          <dt className="text-[10px] uppercase tracking-[0.18em] text-bone/55">
                            {isEs ? "Duración" : "Duration"}
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-bone/75">
                            {disp ? disp.duration[lang] : `${ex.duration_minutes} min`}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase tracking-[0.18em] text-bone/55">
                            {disp ? disp.secondKey[lang] : isEs ? "Cupos" : "Spots"}
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-bone/75">
                            {disp ? disp.secondValue[lang] : ex.max_capacity_per_slot}
                          </dd>
                        </div>
                      </dl>

                      <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
                        <span className="inline-flex items-center gap-2 text-gce-accent">
                          <span className={`h-2 w-2 rounded-full ${dot}`} />
                          {isEs ? "Ver y consultar" : "View and inquire"}
                        </span>
                        <span className="text-bone/40 transition group-hover:translate-x-1 group-hover:text-gce-accent">
                          →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* BANDA CTA CONTACTO */}
      <section className="bg-gce-accent">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 pb-28 pt-12 sm:flex-row sm:items-center sm:py-12">
          <div>
            <div className="eyebrow text-gce-structure/70">
              {isEs ? "¿Algo a medida?" : "Something custom?"}
            </div>
            <p className="display mt-2 text-2xl text-gce-structure sm:text-3xl">
              {isEs
                ? "¿BUSCAS ALGO PRIVADO? ESCRIBE →"
                : "LOOKING FOR SOMETHING PRIVATE? WRITE →"}
            </p>
          </div>
          <a
            href="mailto:Gerardocampos.estudio@gmail.com"
            className="inline-flex h-12 items-center justify-center border-2 border-gce-structure px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-structure hover:text-gce-accent gce-badge"
          >
            {isEs ? "Escribir al estudio" : "Email the studio"}
          </a>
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
  if (!hasLocale(routing.locales, locale)) return { title: "—" };
  return { title: locale === "en" ? "Experiences" : "Experiencias" };
}
