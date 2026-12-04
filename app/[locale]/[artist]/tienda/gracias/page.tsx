import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import {
  payMethodLabel,
  paymentInstructions,
  type PayMethod,
} from "@/lib/payments/instructions";

export default async function ThanksPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; artist: string }>;
  searchParams: Promise<{ m?: string; order?: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const { m, order } = await searchParams;
  const method = (m ?? null) as PayMethod | null;
  const instructions = paymentInstructions(method);

  const isEn = locale === "en";
  const eyebrow = isEn ? "04 · ORDER CONFIRMED" : "04 · COMPRA CONFIRMADA";
  const headline = isEn
    ? "THANK YOU FOR BELIEVING IN REAL ART"
    : "GRACIAS POR CREER EN EL ARTE REAL";
  const subline = isEn
    ? "Your order has been confirmed. The certificate of authenticity is on its way."
    : "Tu compra ha sido confirmada. El certificado de autenticidad está en camino.";

  const certifiedLabel = isEn ? "CERTIFICATE ISSUED" : "CERTIFICADO EMITIDO";

  const steps = isEn
    ? [
        { n: "01", t: "YOU'LL RECEIVE AN EMAIL", d: "With the certificate of authenticity and shipping details." },
        { n: "02", t: "SCAN THE NFC", d: "Each piece carries an NFC chip that proves its origin." },
        { n: "03", t: "YOUR ARTWORK SPEAKS", d: "Real art, signed, certified." },
      ]
    : [
        { n: "01", t: "RECIBIRÁS EMAIL", d: "Con el certificado de autenticidad y los detalles de envío." },
        { n: "02", t: "ESCANEA EL NFC", d: "Cada obra lleva un chip NFC que prueba su origen." },
        { n: "03", t: "TU OBRA HABLA", d: "Arte real, firmado, certificado." },
      ];

  const ctaCert = isEn ? "VIEW MY CERTIFICATE" : "VER MI CERTIFICADO";
  const ctaExplore = isEn ? "KEEP EXPLORING" : "SEGUIR EXPLORANDO";

  return (
    <main className="bg-gce-structure text-gce-canvas">
      {/* Hero celebratorio */}
      <section className="relative isolate overflow-hidden bg-gce-structure">
        <video
          src="/brand/gerardo-campos/animation/logo-animado.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gce-structure/70" />

        {/* Confetti decorativo */}
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-00.png"
          alt=""
          width={1773}
          height={888}
          aria-hidden
          className="pointer-events-none absolute left-[8%] top-[18%] w-[90px] h-auto -rotate-12 opacity-80"
        />
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-05.png"
          alt=""
          width={1773}
          height={888}
          aria-hidden
          className="pointer-events-none absolute right-[12%] top-[22%] w-[70px] h-auto rotate-[18deg] opacity-80"
        />
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-00.png"
          alt=""
          width={1773}
          height={888}
          aria-hidden
          className="pointer-events-none absolute bottom-[18%] right-[8%] w-[60px] h-auto rotate-[28deg] opacity-70"
        />
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-05.png"
          alt=""
          width={1773}
          height={888}
          aria-hidden
          className="pointer-events-none absolute bottom-[14%] left-[14%] w-[80px] h-auto -rotate-[20deg] opacity-70"
        />

        <div className="relative mx-auto flex min-h-[80dvh] max-w-5xl flex-col items-center justify-center px-6 py-24 text-center">
          <div className="relative mb-10">
            <Image
              src="/brand/gerardo-campos/stickers/STICKER-02.png"
              alt=""
              width={1773}
              height={888}
              priority
              className="w-[260px] h-auto -rotate-6 drop-shadow-2xl"
            />
          </div>
          <div className="eyebrow text-gce-accent">{eyebrow}</div>
          <h1 className="display mt-6 text-5xl text-bone text-balance sm:text-7xl">
            {headline}
          </h1>
          <p className="mt-6 max-w-xl text-base text-bone/75 sm:text-lg">
            {subline}
          </p>
        </div>
      </section>

      {/* Pedido + instrucciones de pago */}
      {(order || method) && (
        <section className="bg-gce-structure-soft px-6 py-14 border-y-2 border-gce-concrete/15">
          <div className="mx-auto max-w-2xl">
            <div className="border-2 border-gce-accent/40 bg-gce-structure gce-badge p-6 sm:p-8">
              {order && (
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-gce-concrete/15 pb-4">
                  <span className="eyebrow text-bone/65">
                    {isEn ? "ORDER NUMBER" : "N° DE PEDIDO"}
                  </span>
                  <span className="display text-2xl text-gce-accent">{order}</span>
                </div>
              )}
              <div className="eyebrow text-gce-accent mb-2">
                {isEn ? "HOW TO PAY" : "CÓMO PAGAR"}
              </div>
              <p className="text-sm text-bone/80">
                {isEn ? "Chosen method:" : "Método elegido:"}{" "}
                <strong className="text-bone">{payMethodLabel(method)}</strong>
              </p>
              {instructions ? (
                <ul className="mt-4 space-y-1.5 text-sm text-bone/85">
                  {instructions.map((line, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-gce-accent">›</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-bone/70">
                  {isEn
                    ? "We'll email you the exact payment details right away. Reply with your receipt and we'll confirm your order."
                    : "Te enviaremos los datos exactos de pago por correo enseguida. Respóndelo con tu comprobante y confirmamos tu pedido."}
                </p>
              )}
              <p className="mt-5 text-xs text-bone/55">
                {isEn
                  ? "Once we confirm your payment, your piece ships with its certificate of authenticity."
                  : "Apenas confirmemos tu pago, tu obra se envía con su certificado de autenticidad."}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Sello autenticidad */}
      <section className="bg-gce-structure px-6 py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-gce-accent gce-badge">
            <Image
              src="/brand/gerardo-campos/logo-isotype-white.png"
              alt=""
              width={88}
              height={88}
              className="h-20 w-20 object-contain"
            />
          </div>
          <p className="display mt-6 text-2xl text-bone sm:text-3xl">
            {certifiedLabel}
          </p>
          <p className="mt-3 text-sm text-bone/65">
            {isEn ? "CREATING FOR THE FUTURE" : "CREANDO PARA EL FUTURO"}
          </p>
        </div>
      </section>

      {/* Próximos pasos */}
      <section className="bg-gce-structure-soft px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="eyebrow text-gce-accent text-center">
            {isEn ? "WHAT HAPPENS NEXT" : "PRÓXIMOS PASOS"}
          </div>
          <div className="relative mt-10 border-2 border-gce-concrete/15 bg-gce-structure gce-badge p-8 sm:p-12">
            <div className="grid gap-8 sm:grid-cols-3">
              {steps.map((s) => (
                <div key={s.n} className="flex flex-col">
                  <span className="display text-5xl text-gce-accent">{s.n}</span>
                  <h3 className="display mt-3 text-xl text-bone">{s.t}</h3>
                  <p className="mt-2 text-sm text-bone/75">{s.d}</p>
                </div>
              ))}
            </div>
            <div className="pointer-events-none absolute -bottom-6 right-6">
              <Image
                src="/brand/gerardo-campos/signature-white.png"
                alt=""
                width={1715}
                height={651}
                className="h-[60px] w-auto opacity-90"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA continuar */}
      <section className="bg-gce-structure px-6 py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center sm:flex-row sm:justify-center">
          <Link
            href={`/${slug}/coleccion`}
            className="inline-flex h-12 items-center justify-center border-2 border-gce-accent bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas hover:border-gce-canvas gce-badge"
          >
            {ctaCert}
          </Link>
          <Link
            href={`/${slug}`}
            className="inline-flex h-12 items-center justify-center border-2 border-gce-canvas/30 px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-canvas transition hover:border-gce-accent hover:text-gce-accent"
          >
            {ctaExplore}
          </Link>
        </div>
      </section>
    </main>
  );
}
