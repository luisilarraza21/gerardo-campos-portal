/**
 * Brief estratégico (REF GCE-BRIEF-01) — página NO listada.
 *
 * No aparece en el nav, el footer, el sitemap ni robots; se comparte solo por
 * link (dentro de un PDF). Sin locale (solo ES). noindex vía metadata +
 * header en next.config.ts.
 */
import type { Metadata } from "next";
import Image from "next/image";
import { BriefForm } from "./brief-form";

export const metadata: Metadata = {
  title: "Brief estratégico",
  robots: { index: false, follow: false, nocache: true },
};

export default function BriefPage() {
  return (
    <div className="min-h-dvh bg-gce-structure pb-40 text-bone">
      <header className="border-b-2 border-gce-concrete/15">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-5 py-5">
          <Image
            src="/brand/gerardo-campos/logo-horizontal-white.png"
            alt="Gerardo Campos Estudio"
            width={160}
            height={160}
            priority
            className="h-12 w-auto shrink-0"
          />
        </div>
      </header>

      <section className="relative overflow-hidden">
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-05.png"
          alt=""
          aria-hidden
          width={1773}
          height={888}
          className="pointer-events-none absolute -right-16 top-10 z-0 hidden h-[360px] w-[360px] object-contain opacity-15 sm:block"
        />
        <div className="relative z-10 mx-auto max-w-3xl px-5 py-14 sm:py-20">
          <div className="eyebrow text-gce-accent">
            Brief estratégico · REF GCE-BRIEF-01
          </div>
          <h1 className="display mt-4 text-5xl text-bone sm:text-7xl">
            Toda obra empieza
            <span className="block text-gce-accent">con una conversación</span>
          </h1>
          <p className="mt-6 max-w-[62ch] text-lg text-bone/80">
            Este cuestionario nos permite entender su negocio desde adentro: su
            propósito, su público y la ambición detrás de su proyecto. Responda
            con libertad y con visión de futuro. Con sus respuestas diseñaremos
            una propuesta a la medida exacta de lo que su marca necesita.
          </p>
          <div className="eyebrow mt-6 flex flex-wrap gap-x-7 gap-y-2 text-bone/60">
            <span>10 secciones</span>
            <span>Unos 15 minutos</span>
            <span>Su borrador se guarda en este navegador</span>
          </div>
        </div>
      </section>

      <BriefForm />
    </div>
  );
}
