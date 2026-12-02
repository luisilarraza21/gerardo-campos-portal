import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";
import { getArtistBySlug, getArtistWorks } from "@/lib/public/artist-data";

export default async function CertificatesPage({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();
  const t = await getTranslations("certificates_section");
  const isEs = locale === "es";

  const works = await getArtistWorks(artist.id);
  const certifiedWorks = works.filter((w) => w.is_certified);
  const demoWork = certifiedWorks[0] ?? works[0];

  const eyebrow = "07 · CERTIFICADOS";
  const headline = isEs
    ? "CERTIFICADOS DE AUTENTICIDAD"
    : "AUTHENTICITY CERTIFICATES";

  const heroLead = isEs
    ? "Cada obra firmada digitalmente con Ed25519, anclada por chip NFC físico y verificable públicamente desde Supabase. Sin intermediarios, sin dudas: el certificado vive en la obra y en la red al mismo tiempo."
    : "Every piece digitally signed with Ed25519, anchored by a physical NFC chip and publicly verifiable through Supabase. No middlemen, no doubts: the certificate lives in the artwork and on the network at once.";

  const howSteps = [
    {
      n: "01",
      title: isEs ? "FIRMA ED25519" : "ED25519 SIGNATURE",
      copy: isEs
        ? "El estudio firma con clave privada el hash de la obra. Imposible de falsificar, verificable por cualquiera con la clave pública."
        : "The studio signs the artwork hash with its private key. Impossible to forge, verifiable by anyone holding the public key.",
    },
    {
      n: "02",
      title: isEs ? "NFC + QR" : "NFC + QR",
      copy: isEs
        ? "Chip NFC adherido a la obra física + QR impreso en la hoja membretada. Doble vía de acceso al passport digital."
        : "NFC chip embedded in the physical work + QR printed on the letterhead. Dual gateway to the digital passport.",
    },
    {
      n: "03",
      title: isEs ? "VERIFICACIÓN PÚBLICA" : "PUBLIC VERIFICATION",
      copy: isEs
        ? "Cualquiera escanea, cualquiera verifica. El passport público muestra firma, procedencia y trazabilidad sin login."
        : "Anyone scans, anyone verifies. The public passport shows signature, provenance and traceability with no login.",
    },
  ];

  return (
    <main className="bg-gce-structure text-gce-canvas">
      {/* Hero manifiesto */}
      <section className="relative overflow-hidden bg-gce-structure px-6 py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex justify-center lg:justify-end">
            <div
              className="relative h-64 w-64 sm:h-80 sm:w-80"
              style={{ transform: "rotate(-6deg)" }}
            >
              <Image
                src="/brand/gerardo-campos/stickers/STICKER-02.png"
                alt="ART sticker magenta"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="eyebrow text-gce-accent">{eyebrow}</div>
            <h1 className="display mt-6 text-balance text-5xl text-bone sm:text-7xl lg:text-8xl">
              {headline}
            </h1>
          </div>
          <div className="flex justify-center lg:justify-start">
            <div
              className="relative h-64 w-64 sm:h-80 sm:w-80"
              style={{ transform: "rotate(6deg)" }}
            >
              <Image
                src="/brand/gerardo-campos/stickers/STICKER-05.png"
                alt="ART sticker teal"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>
        </div>
        <p className="mx-auto mt-12 max-w-3xl text-center text-base leading-relaxed text-bone/75 sm:text-lg">
          {heroLead}
        </p>
      </section>

      {/* Cómo funciona */}
      <section className="bg-gce-structure-soft px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="eyebrow text-gce-accent">
            {isEs ? "Cómo funciona" : "How it works"}
          </div>
          <h2 className="display mt-4 text-balance text-4xl text-bone sm:text-5xl">
            {isEs ? "TRES CAPAS, UNA VERDAD" : "THREE LAYERS, ONE TRUTH"}
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {howSteps.map((step, idx) => (
              <div
                key={step.n}
                className="relative border-2 border-gce-concrete/15 bg-gce-structure p-8 gce-badge"
              >
                <div className="relative h-10 w-10">
                  <Image
                    src="/brand/gerardo-campos/logo-isotype-white.png"
                    alt=""
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="display mt-6 text-6xl text-gce-accent">
                  {step.n}
                </div>
                <h3 className="display mt-4 text-2xl text-bone">
                  {step.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-bone/75">
                  {step.copy}
                </p>
                {idx === 2 && (
                  <div className="absolute bottom-6 right-6 h-16 w-16">
                    <Image
                      src="/brand/gerardo-campos/logo-badge-color.png"
                      alt="Sello verificado"
                      fill
                      className="object-contain"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo certificado */}
      <section className="relative overflow-hidden bg-gce-structure px-6 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <div className="relative aspect-[3/4] w-full overflow-hidden border-2 border-gce-concrete/15 gce-badge">
              <Image
                src="/brand/gerardo-campos/papeleria/hoja-membretada.jpg"
                alt="Certificado demo — hoja membretada"
                fill
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-4 h-28 w-48">
              <Image
                src="/brand/gerardo-campos/signature-white.png"
                alt="Firma Gerardo Campos"
                fill
                className="object-contain"
              />
            </div>
          </div>
          <div>
            <div className="eyebrow text-gce-accent">
              {isEs ? "Demo en vivo" : "Live demo"}
            </div>
            <h2 className="display mt-4 text-balance text-4xl text-bone sm:text-5xl">
              {isEs
                ? "VEÁLO ANTES DE CREERLO"
                : "SEE IT BEFORE YOU BELIEVE IT"}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-bone/75">
              {isEs
                ? "Abra un passport real: firma criptográfica, hash de la obra, historial de propietarios y verificación pública sin intermediarios."
                : "Open a real passport: cryptographic signature, artwork hash, ownership history and public verification with no middlemen."}
            </p>
            {demoWork ? (
              <Link
                href={`/passport/${artist.slug}/${demoWork.slug}`}
                className="mt-8 inline-flex h-12 items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas gce-badge"
              >
                {isEs
                  ? "VER CERTIFICADO DEMO →"
                  : "VIEW DEMO CERTIFICATE →"}
              </Link>
            ) : (
              <div className="mt-8 inline-flex h-12 items-center justify-center border-2 border-gce-canvas/30 px-7 text-sm font-bold uppercase tracking-[0.18em] text-bone/55">
                {isEs ? "Demo próximamente" : "Demo coming soon"}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Listado emitidos */}
      <section className="bg-gce-structure-soft px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="eyebrow text-gce-accent">
            {isEs ? "Certificados emitidos" : "Issued certificates"}
          </div>
          <h2 className="display mt-4 text-balance text-4xl text-bone sm:text-5xl">
            {isEs ? "OBRAS CERTIFICADAS" : "CERTIFIED WORKS"}
          </h2>
          {certifiedWorks.length === 0 ? (
            <div className="mt-12 border-2 border-gce-concrete/15 bg-gce-structure p-12 text-center text-sm text-bone/65 gce-badge">
              {isEs
                ? "Aún no hay obras con certificado público emitido. Pronto."
                : "No works with a public certificate issued yet. Coming soon."}
            </div>
          ) : (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {certifiedWorks.map((work, idx) => {
                const title = isEs ? work.title_es : work.title_en;
                const certNumber = String(idx + 1).padStart(3, "0");
                return (
                  <Link
                    key={work.id}
                    href={`/passport/${artist.slug}/${work.slug}`}
                    className="group relative block overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure gce-badge-filled"
                  >
                    {work.primary_image_url ? (
                      <div className="relative aspect-[4/5] w-full overflow-hidden">
                        <Image
                          src={work.primary_image_url}
                          alt={title ?? work.slug}
                          fill
                          className="object-cover transition group-hover:scale-[1.02]"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[4/5] w-full bg-gce-structure-soft" />
                    )}
                    <div className="absolute right-4 top-4 h-14 w-14">
                      <Image
                        src="/brand/gerardo-campos/logo-badge-color.png"
                        alt="Certificado"
                        fill
                        className="object-contain"
                      />
                    </div>
                    <div className="p-6">
                      <div className="display text-xs text-bone/55">
                        {isEs ? "Certificado" : "Certificate"} N°
                      </div>
                      <div className="display mt-1 text-4xl text-gce-accent">
                        {certNumber}
                      </div>
                      <h3 className="display mt-4 text-lg text-bone">
                        {title}
                      </h3>
                      {work.year && (
                        <div className="mt-1 text-xs text-bone/55">
                          {work.year}
                          {work.technique ? ` · ${work.technique}` : ""}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA cierre */}
      <section className="bg-gce-accent px-6 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="display text-balance text-4xl text-gce-structure sm:text-6xl lg:text-7xl">
            {isEs
              ? "CADA OBRA HABLA POR SÍ MISMA"
              : "EVERY WORK SPEAKS FOR ITSELF"}
          </h2>
          <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-gce-structure/80">
            {t("title")}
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
  const t = await getTranslations({ locale, namespace: "certificates_section" });
  return { title: t("title") };
}
