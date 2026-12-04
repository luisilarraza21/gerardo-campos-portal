import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import { getArtistBySlug, getWorkBySlug } from "@/lib/public/artist-data";
import { getExperienceBySlug } from "@/lib/public/experiences-data";
import { ContactForm } from "./contact-form";

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; artist: string }>;
  searchParams: Promise<{ work?: string; experience?: string; date?: string }>;
}) {
  const { locale, artist: slug } = await params;
  const { work: workSlug, experience: experienceSlug, date } = await searchParams;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  await getTranslations("contact");

  const work = workSlug ? await getWorkBySlug(artist.id, workSlug) : null;
  const experience = experienceSlug
    ? await getExperienceBySlug(artist.id, experienceSlug)
    : null;
  const experienceTitle = experience
    ? ((locale === "en" ? experience.title_en : null) ?? experience.title_es)
    : null;
  const piece = work
    ? {
        label: locale === "en" ? "You are asking about" : "Consultas por la pieza",
        title: (locale === "en" ? work.title_en : null) ?? work.title_es,
      }
    : experienceTitle
      ? {
          label: locale === "en" ? "Experience" : "Consultas por la experiencia",
          title: experienceTitle,
        }
      : null;

  // La experiencia y la fecha viajan dentro del mensaje, editable por el visitante.
  const when = date && !Number.isNaN(Date.parse(date))
    ? new Date(date).toLocaleString(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Caracas",
      })
    : null;
  const defaultMessage = experienceTitle
    ? locale === "en"
      ? `I would like to ask about "${experienceTitle}".${when ? ` Preferred date: ${when} (Caracas time).` : ""}`
      : `Quiero consultar por "${experienceTitle}".${when ? ` Fecha preferida: ${when} (hora de Caracas).` : ""}`
    : undefined;

  const eyebrow = locale === "en" ? "06 · WRITE TO US" : "06 · ESCRÍBENOS";
  const headline = locale === "en" ? "ESTUDIO CONTACT" : "CONTACTAR ESTUDIO";
  const subline =
    locale === "en"
      ? "Reach out for commissions, exhibitions or collector inquiries. The studio replies from Caracas, Miami and Argentina."
      : "Escríbenos por encargos, exposiciones o consultas de coleccionistas. El estudio responde desde Caracas, Miami y Argentina.";

  return (
    <main className="bg-gce-structure text-gce-canvas">
      {/* HERO */}
      <section className="relative overflow-hidden border-b-2 border-gce-concrete/15 bg-gce-structure">
        <Image
          src="/brand/gerardo-campos/instagram/HD-04.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.12]"
        />
        <div className="absolute inset-0 bg-gce-structure/85" />
        <div
          aria-hidden
          className="pointer-events-none absolute right-6 top-10 hidden opacity-25 sm:block z-10"
          style={{ transform: "rotate(6deg)" }}
        >
          <Image
            src="/brand/gerardo-campos/stickers/STICKER-05.png"
            alt=""
            width={1773}
            height={888}
            className="h-auto w-[220px]"
          />
        </div>
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <div className="eyebrow text-gce-accent">{eyebrow}</div>
          <h1 className="display mt-5 text-5xl text-bone text-balance sm:text-7xl">
            {headline}
          </h1>
          <p className="mt-6 max-w-2xl text-base text-bone/75 sm:text-lg">
            {subline}
          </p>
        </div>
      </section>

      {/* SPLIT: tarjeta + formulario */}
      <section className="bg-gce-structure">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-24 lg:grid-cols-2">
          {/* IZQ — Tarjeta flip + datos */}
          <div className="flex flex-col gap-8">
            {/* Tarjeta con aspect ratio real (business card ~7:4) y object-contain
                para que SIEMPRE se vea toda la información sin recortar. */}
            <div className="group relative aspect-[7/4] w-full [perspective:1200px]">
              <div className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
                <div className="absolute inset-0 overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge [backface-visibility:hidden]">
                  <Image
                    src="/brand/gerardo-campos/papeleria/tarjeta-01-turquesa.jpg"
                    alt="Tarjeta Gerardo Campos — anverso"
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="absolute inset-0 overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <Image
                    src="/brand/gerardo-campos/papeleria/tarjeta-02-turquesa.jpg"
                    alt="Tarjeta Gerardo Campos — reverso"
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            </div>

            <ul className="space-y-4 border-2 border-gce-concrete/15 bg-gce-structure-soft p-6 gce-badge">
              <li>
                <div className="eyebrow text-gce-accent">Instagram</div>
                <div className="display mt-1 text-xl text-bone">
                  @gerardoecampos
                </div>
              </li>
              <li>
                <div className="eyebrow text-gce-accent">Caracas</div>
                <div className="display mt-1 text-xl text-bone">
                  +58 424 137 77 76
                </div>
              </li>
              <li>
                <div className="eyebrow text-gce-accent">Miami</div>
                <div className="display mt-1 text-xl text-bone">
                  +1 645 214 27 83
                </div>
              </li>
              <li>
                <div className="eyebrow text-gce-accent">Email</div>
                <div className="mt-1 break-all text-base text-bone/85">
                  Gerardocampos.estudio@gmail.com
                </div>
              </li>
              <li>
                <div className="eyebrow text-gce-accent">Estudio</div>
                <div className="display mt-1 text-xl text-bone">
                  CARACAS · MIAMI · ARGENTINA
                </div>
              </li>
            </ul>

            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-gce-concrete/15">
                <Image
                  src="/brand/gerardo-campos/instagram/profile.webp"
                  alt="Gerardo Campos"
                  fill
                  className="object-cover"
                />
              </div>
              <p className="text-bone/75">
                &ldquo;{locale === "en" ? "Creating for the future" : "Creando para el futuro"}&rdquo;
              </p>
            </div>
          </div>

          {/* DER — Formulario */}
          <div className="border-2 border-gce-concrete/15 bg-gce-structure-soft p-6 gce-badge sm:p-8">
            <Suspense>
              <ContactForm
                artistSlug={slug}
                piece={piece}
                defaultMessage={defaultMessage}
              />
            </Suspense>
          </div>
        </div>
      </section>

      {/* FOOTER FIRMA */}
      <section className="border-t-2 border-gce-concrete/15 bg-gce-structure-soft">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 py-16 sm:py-20">
          <div>
            <Image
              src="/brand/gerardo-campos/signature-white.png"
              alt="Firma Gerardo Campos"
              width={1715}
              height={651}
              className="h-[120px] w-auto"
            />
          </div>
          <p className="display text-3xl text-bone sm:text-5xl">
            {locale === "en" ? "CREATING FOR THE FUTURE" : "CREANDO PARA EL FUTURO"}
          </p>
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
  const t = await getTranslations({ locale, namespace: "contact" });
  return { title: t("title") };
}
