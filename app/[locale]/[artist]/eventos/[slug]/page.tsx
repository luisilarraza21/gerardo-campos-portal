/**
 * Detalle de una experiencia + calendario para solicitar fecha.
 * La consulta va al formulario de contacto; el estudio confirma.
 */
import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";
import { getArtistBySlug } from "@/lib/public/artist-data";
import {
  getAvailabilityContext,
  getExperienceBySlug,
} from "@/lib/public/experiences-data";
import { EXPERIENCE_DISPLAY } from "@/lib/public/experience-display";
import { BookingCalendar } from "@/components/public/booking-calendar";

const CTA =
  "inline-flex h-12 w-full items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas gce-badge";

export default async function ExperienceDetail({
  params,
}: {
  params: Promise<{ locale: string; artist: string; slug: string }>;
}) {
  const { locale, artist: artistSlug, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(artistSlug);
  if (!artist) notFound();
  const experience = await getExperienceBySlug(artist.id, slug);
  if (!experience) notFound();

  const isEs = locale === "es";
  const disp = EXPERIENCE_DISPLAY[experience.slug];
  const title = isEs ? experience.title_es : (experience.title_en ?? experience.title_es);
  const description = isEs
    ? experience.description_es
    : (experience.description_en ?? experience.description_es);

  // Cargamos disponibilidad: hoy hasta hoy+max_advance_days
  const now = new Date();
  const rangeEnd = new Date(now.getTime() + experience.max_advance_days * 86_400_000);
  const { rules, blocks, bookings } = await getAvailabilityContext(
    artist.id,
    experience.id,
    now,
    rangeEnd,
  );

  const consultHref = `/${artistSlug}/contacto?experience=${experience.slug}`;
  const eyebrow = isEs ? "EXPERIENCIA · ESTUDIO" : "EXPERIENCE · STUDIO";

  return (
    <main className="bg-gce-structure">
      {/* Breadcrumb */}
      <section className="bg-gce-structure border-b-2 border-gce-concrete/15">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <nav className="eyebrow text-bone/65">
            <Link
              href={`/${artistSlug}/eventos`}
              className="hover:text-gce-accent transition"
            >
              {isEs ? "EVENTOS" : "EVENTS"}
            </Link>
            <span className="mx-2 text-gce-accent">·</span>
            <span className="text-bone">{title}</span>
          </nav>
        </div>
      </section>

      {/* Hero experiencia */}
      <section className="bg-gce-structure">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
            {/* Cover */}
            <div className="relative aspect-[4/5] overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge-filled">
              {experience.cover_image_url && (
                <Image
                  src={experience.cover_image_url}
                  alt={title}
                  fill
                  sizes="(min-width: 1024px) 512px, 100vw"
                  className="object-cover"
                  priority
                />
              )}
              <div className="pointer-events-none absolute bottom-6 left-6 opacity-25">
                <Image
                  src="/brand/gerardo-campos/logo-isotype-white.png"
                  alt=""
                  width={88}
                  height={88}
                  className="h-16 w-16 object-contain"
                />
              </div>
            </div>

            {/* Info */}
            <div>
              <div className="eyebrow text-gce-accent">{eyebrow}</div>
              <h1 className="display mt-4 text-5xl text-bone sm:text-7xl text-balance">
                {title}
              </h1>
              {description && (
                <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-bone/85">
                  {description}
                </p>
              )}

              <dl className="mt-10 grid grid-cols-2 gap-px bg-gce-concrete/15 border-2 border-gce-concrete/15">
                <div className="bg-gce-structure-soft p-5">
                  <dt className="display text-xs text-gce-accent">
                    {isEs ? "DURACIÓN" : "DURATION"}
                  </dt>
                  <dd className="mt-2 text-lg font-bold text-bone">
                    {disp ? disp.duration[isEs ? "es" : "en"] : `${experience.duration_minutes} min`}
                  </dd>
                </div>
                <div className="bg-gce-structure-soft p-5">
                  <dt className="display text-xs text-gce-accent uppercase">
                    {disp ? disp.secondKey[isEs ? "es" : "en"] : isEs ? "CUPOS" : "SPOTS"}
                  </dt>
                  <dd className="mt-2 text-lg font-bold text-bone">
                    {disp ? disp.secondValue[isEs ? "es" : "en"] : experience.max_capacity_per_slot}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Qué incluye / nota editorial */}
      {(experience.what_includes || experience.what_to_bring) && (
        <section className="bg-gce-structure-soft border-y-2 border-gce-concrete/15">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <div className="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-start">
              <div className="flex justify-center lg:justify-start">
                <Image
                  src="/brand/gerardo-campos/signature-white.png"
                  alt=""
                  width={1715}
                  height={651}
                  className="h-16 w-auto opacity-80"
                />
              </div>
              <div className="grid gap-8 sm:grid-cols-2">
                {experience.what_includes && (
                  <article className="border-l-2 border-gce-accent pl-5">
                    <div className="eyebrow text-gce-accent">
                      {isEs ? "QUÉ INCLUYE" : "WHAT'S INCLUDED"}
                    </div>
                    <p className="mt-3 whitespace-pre-line italic text-bone/85 leading-relaxed">
                      {experience.what_includes}
                    </p>
                  </article>
                )}
                {experience.what_to_bring && (
                  <article className="border-l-2 border-gce-accent pl-5">
                    <div className="eyebrow text-gce-accent">
                      {isEs ? "QUÉ TRAER" : "WHAT TO BRING"}
                    </div>
                    <p className="mt-3 whitespace-pre-line italic text-bone/85 leading-relaxed">
                      {experience.what_to_bring}
                    </p>
                  </article>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Calendario booking */}
      <section className="bg-gce-structure">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            <div className="border-2 border-gce-concrete/15 bg-gce-structure-soft p-6 sm:p-8 gce-badge">
              <div className="mb-2 eyebrow text-gce-accent">
                {isEs ? "AGENDA" : "SCHEDULE"}
              </div>
              <h2 className="display text-3xl text-bone sm:text-4xl">
                {isEs ? "ELIGE DÍA Y HORA" : "PICK DATE AND TIME"}
              </h2>
              <div className="mt-6">
                <BookingCalendar
                  artistSlug={artistSlug}
                  experience={experience}
                  rules={rules}
                  blocks={blocks}
                  bookings={bookings}
                />
              </div>
            </div>

            {/* CTA sidebar / sticky */}
            <aside className="lg:sticky lg:top-24">
              <div className="border-2 border-gce-concrete/15 bg-gce-structure-soft p-6 sm:p-8 gce-badge">
                <div className="eyebrow text-gce-accent">
                  {isEs ? "A CONSULTA" : "ON REQUEST"}
                </div>
                <p className="mt-3 text-sm text-bone/65 leading-relaxed">
                  {isEs
                    ? "Elige una fecha en el calendario o escríbenos. El estudio confirma la disponibilidad."
                    : "Pick a date in the calendar or write to us. The studio confirms availability."}
                </p>
                <div className="mt-6 hidden lg:block">
                  <Link href={consultHref} className={CTA}>
                    {isEs ? "CONSULTAR" : "INQUIRE"}
                  </Link>
                </div>
                <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-bone/55">
                  {isEs ? "CREANDO PARA EL FUTURO" : "CREATING FOR THE FUTURE"}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Sticky bottom mobile CTA */}
      <div className="sticky bottom-0 z-40 border-t-2 border-gce-concrete/15 bg-gce-structure/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-end px-4 py-3">
          <Link href={consultHref} className={CTA}>
            {isEs ? "CONSULTAR" : "INQUIRE"}
          </Link>
        </div>
      </div>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; artist: string; slug: string }>;
}) {
  const { locale, artist: artistSlug, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return { title: "—" };
  const artist = await getArtistBySlug(artistSlug);
  if (!artist) return { title: "—" };
  const experience = await getExperienceBySlug(artist.id, slug);
  if (!experience) return { title: "—" };
  const title =
    locale === "en"
      ? (experience.title_en ?? experience.title_es)
      : experience.title_es;
  return { title };
}
