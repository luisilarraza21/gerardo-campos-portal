/**
 * PENGUIN ENDLESS LOVE — Sub-marca minimalista de Gerardo Campos.
 *
 * USA LOS ASSETS OFICIALES de /public/brand/penguin/ extraídos del
 * manual "Penguin Endless Love v1" (thecstudio). No inventamos visuales:
 * solo composición con los archivos provistos.
 *
 * Sistema visual aislado en [data-penguin] (globals.css).
 * Tagline oficial: "Hecho para permanecer."
 */
import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import { getArtistBySlug } from "@/lib/public/artist-data";
import { Link } from "@/lib/i18n/navigation";
import { PENGUIN_SHOP_URL } from "@/lib/public/penguin-links";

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

  const isEs = locale === "es";

  return (
    <div data-penguin className="min-h-dvh bg-[var(--penguin-coal)] text-[var(--penguin-ivory)]">
      {/* ============================================================ */}
      {/* HERO — Lockup oficial + tagline                               */}
      {/* ============================================================ */}
      <section className="relative bg-[var(--penguin-coal)] text-[var(--penguin-ivory)]">
        <div className="mx-auto flex max-w-5xl flex-col items-center px-4 py-28 text-center sm:py-36 lg:py-44">
          <div className="penguin-eyebrow text-[var(--penguin-warm-stone)]">
            {isEs ? "Colección · Vol. 01" : "Collection · Vol. 01"}
          </div>
          <div className="mt-10 w-full max-w-3xl">
            <Image
              src="/brand/penguin/lockup-white-on-coal.png"
              alt="Penguin Endless Love"
              width={1944}
              height={1123}
              priority
              className="h-auto w-full"
            />
          </div>
          <div className="mt-14 h-px w-16 bg-[var(--penguin-warm-stone)]" />
          <p className="penguin-display mt-8 text-lg italic text-[var(--penguin-ivory)]/85 sm:text-2xl">
            {isEs ? "Hecho para permanecer." : "Made to last."}
          </p>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ACERCA DE — Foto sculpture + manifiesto del manual            */}
      {/* ============================================================ */}
      <section className="bg-[var(--penguin-ivory)] text-[var(--penguin-coal)]">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:py-28 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20">
          <div className="order-2 lg:order-1">
            <div className="penguin-eyebrow">
              {isEs ? "01 · Acerca de" : "01 · About"}
            </div>
            <h2 className="penguin-display mt-5 text-3xl text-[var(--penguin-coal)] sm:text-5xl">
              {isEs ? "Una colección escultórica" : "A sculptural collection"}
            </h2>
            <div className="mt-8 space-y-5 text-base leading-relaxed text-[var(--penguin-coal)]/85 sm:text-lg">
              <p>
                {isEs ? (
                  <>
                    <strong>Penguin Endless Love</strong> es una colección escultórica
                    contemporánea que convierte la figura del pingüino en un símbolo
                    de conexión, permanencia y amor eterno. Más que una pieza
                    decorativa, cada obra nace como un objeto de colección.
                  </>
                ) : (
                  <>
                    <strong>Penguin Endless Love</strong> is a contemporary sculptural
                    collection that turns the figure of the penguin into a symbol of
                    connection, permanence and eternal love. More than a decorative
                    piece — each work is born as a collection object.
                  </>
                )}
              </p>
              <p>
                {isEs
                  ? "Inspirada en el ritual de los pingüinos emperadores: el macho entrega una piedra como símbolo de unión, cada Penguin funciona como una presencia simbólica dentro del espacio. Una pieza que no se observa, sino que acompaña, recuerda y proyecta."
                  : "Inspired by the emperor penguin ritual — the male offers a stone as a symbol of bond — each Penguin acts as a symbolic presence within the space. A piece that is not merely observed, but accompanies, remembers and projects."}
              </p>
              <p className="italic text-[var(--penguin-graphite)]">
                {isEs
                  ? "Penguin Endless Love existe para celebrar esos vínculos que no se explican del todo, pero se sienten."
                  : "Penguin Endless Love exists to celebrate bonds that cannot be fully explained, only felt."}
              </p>
            </div>
          </div>
          <div className="order-1 flex justify-center lg:order-2">
            <Image
              src="/brand/penguin/sculpture.webp"
              alt={isEs ? "Escultura Penguin Endless Love" : "Penguin Endless Love sculpture"}
              width={781}
              height={1200}
              priority
              className="h-auto w-full max-w-md object-contain"
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* LOGOTIPO — del manual cap. Logotipo                           */}
      {/* ============================================================ */}
      <section className="bg-[var(--penguin-gallery-white)] text-[var(--penguin-coal)]">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <div className="text-center">
            <div className="penguin-eyebrow">02 · {isEs ? "Logotipo" : "Logotype"}</div>
            <h2 className="penguin-display mt-4 text-3xl sm:text-5xl">
              {isEs ? "Una firma que perdura." : "A signature that endures."}
            </h2>
          </div>
          <div className="mt-16 flex justify-center">
            <Image
              src="/brand/penguin/wordmark-coal.png"
              alt="Penguin Endless Love wordmark"
              width={1222}
              height={277}
              className="h-auto w-full max-w-3xl"
            />
          </div>
          <p className="mx-auto mt-12 max-w-2xl text-center text-base leading-relaxed text-[var(--penguin-coal)]/80 sm:text-lg">
            {isEs
              ? "El logotipo de Penguin Endless Love fue construido desde cero con una pieza tipográfica propia, diseñada para darle a la marca una identidad visual reconocible y autónoma."
              : "The Penguin Endless Love logotype was built from scratch with a custom typographic piece, designed to give the brand a recognizable and autonomous visual identity."}
          </p>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-[var(--penguin-graphite)]">
            {isEs
              ? "Su estructura sans serif combina limpieza, amplitud y peso, aportando atributos formales que aportan carácter sin romper la sobriedad del conjunto."
              : "Its sans-serif structure combines cleanliness, breadth and weight — adding formal traits without breaking the conjunct's sobriety."}
          </p>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ISOTIPO — del manual cap. Isotipo                             */}
      {/* ============================================================ */}
      <section className="bg-[var(--penguin-coal)] text-[var(--penguin-ivory)]">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:py-28 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-20">
          <div className="flex justify-center">
            <div className="relative aspect-square w-full max-w-sm">
              <div className="absolute inset-0 grid place-items-center">
                <div className="aspect-square w-full rounded-full bg-[var(--penguin-ivory)] p-16">
                  <Image
                    src="/brand/penguin/isotype-coal.png"
                    alt="Penguin isotipo"
                    width={462}
                    height={606}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="penguin-eyebrow text-[var(--penguin-warm-stone)]">
              03 · {isEs ? "Isotipo" : "Isotype"}
            </div>
            <h2 className="penguin-display mt-5 text-3xl text-[var(--penguin-ivory)] sm:text-5xl">
              {isEs ? "Forma, contención," : "Form, containment,"}
              <br />
              {isEs ? "permanencia." : "permanence."}
            </h2>
            <div className="mt-8 space-y-4 text-base leading-relaxed text-[var(--penguin-ivory)]/85 sm:text-lg">
              <p>
                {isEs
                  ? "El isotipo sintetiza la esencia de la obra a través de una forma simple, reconocible y cargada de significado: la silueta del pingüino contenida dentro de un óvalo."
                  : "The isotype synthesizes the work's essence through a simple, recognizable form rich in meaning: the penguin's silhouette inside an oval."}
              </p>
              <p>
                {isEs
                  ? "La silueta se trabajó desde la simplificación, eliminando detalles innecesarios para conservar lo esencial de la figura: su porte erguido, su elegancia natural y su proyección hacia el futuro."
                  : "The silhouette was simplified, removing unnecessary details to preserve only the essential of the figure: its upright posture, natural elegance and projection towards the future."}
              </p>
              <p className="text-[var(--penguin-warm-stone)]">
                {isEs
                  ? "El óvalo aporta unidad y contención. Su presencia le da al isotipo un carácter más institucional y coleccionable, acercándolo a la lógica de un sello — una firma de autenticidad."
                  : "The oval brings unity and containment. Its presence gives the isotype a more institutional, collectible character — closer to the logic of a seal — a signature of authenticity."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* IMAGOTIPO — Cap. Imagotipo del manual                         */}
      {/* ============================================================ */}
      <section className="bg-[var(--penguin-sand)] text-[var(--penguin-coal)]">
        <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
          <div className="penguin-eyebrow">04 · {isEs ? "Imagotipo" : "Lockup"}</div>
          <h2 className="penguin-display mt-4 text-3xl sm:text-5xl">
            {isEs ? "Símbolo y palabra, unidos." : "Symbol and word, united."}
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--penguin-coal)]/85 sm:text-lg">
            {isEs
              ? "El imagotipo de Penguin Endless Love integra el isotipo y el logotipo en una composición unificada, donde ambos elementos se complementan sin perder autonomía. La composición refuerza una lectura más integral, alineada con el carácter artístico y coleccionable de la obra."
              : "The Penguin Endless Love lockup integrates isotype and logotype in a unified composition, where both complement without losing autonomy. The composition reinforces a more integral reading aligned with the artistic and collectible character of the work."}
          </p>
          <div className="mt-16 flex justify-center">
            <Image
              src="/brand/penguin/lockup-coal-on-ivory.png"
              alt="Penguin Endless Love imagotipo"
              width={1271}
              height={288}
              className="h-auto w-full max-w-3xl"
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* RITUAL — La piedra del pingüino                               */}
      {/* ============================================================ */}
      <section className="bg-[var(--penguin-ivory)] text-[var(--penguin-coal)]">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:py-28">
          <div className="penguin-eyebrow">05 · {isEs ? "El ritual" : "The ritual"}</div>
          <h2 className="penguin-display mt-4 text-3xl text-[var(--penguin-coal)] sm:text-5xl">
            {isEs ? "La piedra del pingüino." : "The penguin's stone."}
          </h2>
          <div className="mx-auto mt-10 max-w-2xl space-y-5 text-base leading-relaxed text-[var(--penguin-coal)]/85 sm:text-lg">
            <p>
              {isEs
                ? "Cuando el pingüino emperador encuentra a su pareja, le entrega una piedra. Es su forma de decir: te elijo. Para siempre."
                : "When the emperor penguin finds his mate, he offers her a stone. It is his way of saying: I choose you. Forever."}
            </p>
            <p className="penguin-display italic text-[var(--penguin-graphite)]">
              {isEs
                ? "Cada Penguin Endless Love es esa piedra. Un objeto que se entrega, que se recibe, que permanece. No se compra: se elige."
                : "Each Penguin Endless Love is that stone. An object that is given, received, that stays. It isn't bought — it's chosen."}
            </p>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CERTIFICADO — Firmado por Gerardo Campos                      */}
      {/* ============================================================ */}
      <section className="bg-[var(--penguin-coal)] py-20 text-[var(--penguin-ivory)] sm:py-28">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="penguin-eyebrow text-[var(--penguin-warm-stone)]">
            06 · {isEs ? "Autenticidad" : "Authenticity"}
          </div>
          <h2 className="penguin-display mt-4 text-3xl text-[var(--penguin-ivory)] sm:text-5xl">
            {isEs ? "Certificada y numerada." : "Certified and numbered."}
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--penguin-ivory)]/80 sm:text-lg">
            {isEs
              ? "Cada pieza incluye un certificado de autenticidad firmado por Gerardo Campos, con número de edición (XX/10), técnica, dimensiones y año. La obra se entrega en empaque primario diseñado en exclusiva."
              : "Each piece includes a certificate of authenticity signed by Gerardo Campos, with edition number (XX/10), technique, dimensions and year. Delivered in exclusive primary packaging."}
          </p>

          <div className="mx-auto mt-14 max-w-lg bg-[var(--penguin-ivory)] p-10 text-left text-[var(--penguin-coal)] shadow-2xl">
            <div className="flex justify-center">
              <Image
                src="/brand/penguin/lockup-coal-on-ivory.png"
                alt=""
                width={1271}
                height={288}
                className="h-12 w-auto"
              />
            </div>
            <div className="mt-6 border-t border-[rgba(31,31,31,0.10)] pt-6 text-center">
              <div className="penguin-eyebrow">
                {isEs ? "Certificado de autenticidad" : "Certificate of authenticity"}
              </div>
            </div>
            <div className="mt-6 space-y-3 text-sm">
              {[
                { es: "Título", en: "Title", val: "______________________" },
                { es: "Edición", en: "Edition", val: "__ / 10" },
                { es: "Técnica", en: "Technique", val: "______________________" },
                { es: "Año", en: "Year", val: "______________________" },
                { es: "Dimensiones", en: "Dimensions", val: "______________________" },
              ].map((f) => (
                <div key={f.es} className="flex justify-between gap-4 border-b border-[rgba(31,31,31,0.10)] pb-1.5">
                  <span className="text-[var(--penguin-graphite)]">{isEs ? f.es : f.en}</span>
                  <span className="text-[var(--penguin-coal)]/70">{f.val}</span>
                </div>
              ))}
            </div>
            <div className="mt-8 border-t border-[rgba(31,31,31,0.10)] pt-5 text-center">
              <div className="font-[var(--font-anton)] italic text-base text-[var(--penguin-coal)]">
                Gerardo Campos
              </div>
              <div className="penguin-eyebrow mt-1 text-[var(--penguin-graphite)]">
                {isEs ? "Firma del artista" : "Artist signature"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CTA — Adquirir / Reservar                                     */}
      {/* ============================================================ */}
      <section className="bg-[var(--penguin-gallery-white)] py-20 text-[var(--penguin-coal)] sm:py-28">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Image
            src="/brand/penguin/isotype-coal.png"
            alt=""
            width={462}
            height={606}
            className="mx-auto h-20 w-auto opacity-25"
          />
          <h2 className="penguin-display mt-8 text-3xl text-[var(--penguin-coal)] sm:text-5xl">
            {isEs ? "Una piedra que permanece." : "A stone that stays."}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[var(--penguin-coal)]/85">
            {isEs
              ? "Las piezas de la colección se entregan en edición limitada. Para adquirir o reservar, contacta directamente con el estudio."
              : "Pieces are released in limited edition. To acquire or reserve, contact the studio directly."}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${slug}/contacto`}
              className="inline-flex h-12 items-center justify-center bg-[var(--penguin-coal)] px-8 text-xs font-medium uppercase tracking-[0.32em] text-[var(--penguin-ivory)] transition hover:bg-[var(--penguin-graphite)]"
            >
              {isEs ? "Contactar" : "Contact"}
            </Link>
            <a
              href={PENGUIN_SHOP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center justify-center border border-[var(--penguin-coal)] px-8 text-xs font-medium uppercase tracking-[0.32em] text-[var(--penguin-coal)] transition hover:bg-[var(--penguin-coal)] hover:text-[var(--penguin-ivory)]"
            >
              {isEs ? "Elige tu Penguin" : "Choose your Penguin"}
            </a>
          </div>

          <div className="mt-16 border-t border-[rgba(31,31,31,0.10)] pt-8">
            <div className="penguin-eyebrow text-[var(--penguin-graphite)]">
              @penguinendlesslove
            </div>
            <p className="mt-2 text-xs text-[var(--penguin-graphite)]">
              {isEs ? "Una colección de" : "A collection by"}{" "}
              <Link
                href={`/${slug}`}
                className="text-[var(--penguin-coal)] underline-offset-4 hover:underline"
              >
                Gerardo Campos Estudio
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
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
