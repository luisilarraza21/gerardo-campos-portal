/**
 * Certificado visual — según "Ficha Técnica y Diseño UI" (spec del cliente).
 * Un solo componente con dos variantes vía Tailwind (desktop / mobile), pensado
 * para pantalla Y para imprimir a PDF (ver reglas @media print en globals.css).
 *
 * Paleta y tipografía puntuales de ESTE componente (no son las de BRAND.md):
 * fondo #101820 (ya existe como gce-structure), panel de datos #CCF0EE (nuevo,
 * solo para este certificado), texto Anton (título) + Satoshi Medium (cuerpo).
 */
import Image from "next/image";

export type CertificateCardProps = {
  title: string;
  registryId: string | null;
  collectionLabel: string;
  year: number;
  technique: string | null;
  dimensionsLabel: string | null;
  editionLabel: string;
  issuedDateLabel: string | null;
  place: string;
  imageUrl: string | null;
  imageAlt: string;
  qrDataUrl: string | null;
  legalText: string;
  disclaimerText: string;
};

function FichaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
      <dt className="w-full shrink-0 text-[10px] font-bold uppercase tracking-wide text-[#101820]/70 sm:w-[150px]">
        {label}
      </dt>
      <dd className="text-[12px] font-medium leading-snug text-[#101820]">{value}</dd>
    </div>
  );
}

export function CertificateCard({
  title,
  registryId,
  collectionLabel,
  year,
  technique,
  dimensionsLabel,
  editionLabel,
  issuedDateLabel,
  place,
  imageUrl,
  imageAlt,
  qrDataUrl,
  legalText,
  disclaimerText,
}: CertificateCardProps) {
  const fields: Array<[string, string]> = [];
  if (registryId) fields.push(["ID de registro", registryId]);
  fields.push(["Colección / Clasificación", collectionLabel]);
  fields.push(["Año de creación", String(year)]);
  if (technique) fields.push(["Técnica y soporte", technique]);
  if (dimensionsLabel) fields.push(["Dimensiones", dimensionsLabel]);
  fields.push(["Tipo de edición", editionLabel]);
  if (issuedDateLabel) fields.push(["Fecha de emisión", issuedDateLabel]);
  fields.push(["Lugar de emisión", place]);

  return (
    <div
      id="certificate-print-card"
      className="certificate-card relative mx-auto flex w-full max-w-[390px] flex-col overflow-hidden border-2 border-[#101820] sm:max-w-[1123px] sm:flex-row"
    >
      {/* Capa 1 — fondos planos de cada columna (debajo de la cinta) */}
      <div className="absolute inset-0 z-0 flex flex-col sm:flex-row">
        <div className="h-[420px] w-full shrink-0 bg-[#CCF0EE] sm:h-auto sm:w-[390px]" />
        <div className="flex-1 bg-[#CCF0EE]" />
      </div>

      {/* Capa 2 — cinta teal decorativa: atraviesa TODA la tarjeta, recortada a
          su borde, por debajo del contenido pero por encima de los fondos. */}
      <Image
        src="/brand/gerardo-campos/certificado-cinta-teal.png"
        alt=""
        aria-hidden
        fill
        className="pointer-events-none z-[1] object-cover opacity-90 print:opacity-90"
      />

      {/* Capa 3 — contenido real, siempre por encima de la cinta */}
      <div className="relative z-[2] flex w-full flex-col sm:flex-row">
        {/* Columna imagen — SIEMPRE completa, nunca recortada */}
        <div className="relative h-[420px] w-full shrink-0 sm:h-auto sm:w-[390px]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              sizes="(min-width: 640px) 390px, 100vw"
              className="object-contain object-top p-4 sm:object-center sm:p-6"
            />
          ) : (
            <div className="grid h-full place-items-center">
              <Image
                src="/brand/gerardo-campos/logo-isotype-white.png"
                alt=""
                width={100}
                height={100}
                className="opacity-30"
              />
            </div>
          )}
        </div>

        {/* Columna datos — texto oscuro */}
        <div className="flex flex-1 flex-col justify-between gap-8 p-6 sm:p-9">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Image
                src="/brand/gerardo-campos/logo-isotype-color.png"
                alt=""
                width={28}
                height={28}
                className="h-6 w-6 shrink-0"
              />
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#101820]/70">
                Gerardo Campos Estudio · Certificado de autenticidad
              </span>
            </div>

            <h1
              className="font-display text-[26px] uppercase leading-[0.95] text-[#101820] sm:text-[32px]"
              style={{ fontFamily: "var(--font-display), Impact, sans-serif" }}
            >
              {title}
            </h1>

            <dl className="flex flex-col gap-2.5 border-t border-[#101820]/15 bg-[#CCF0EE]/90 pt-4 backdrop-blur-sm">
              {fields.map(([label, value]) => (
                <FichaRow key={label} label={label} value={value} />
              ))}
            </dl>

            <p className="bg-[#CCF0EE]/90 text-[11px] font-medium leading-relaxed text-[#101820] backdrop-blur-sm sm:text-[12px]">
              {legalText}
            </p>
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end sm:justify-between">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- data URL, next/image no aplica
                <img
                  src={qrDataUrl}
                  alt="Código QR de verificación"
                  width={100}
                  height={100}
                  className="h-[100px] w-[100px] shrink-0 bg-white p-1"
                />
              ) : (
                <div className="h-[100px] w-[100px] shrink-0 bg-white/50" aria-hidden />
              )}
              <Image
                src="/brand/gerardo-campos/certificado-firma-oficial.png"
                alt="Firma oficial de Gerardo Campos"
                width={192}
                height={85}
                className="h-[85px] w-auto"
              />
            </div>

            <p className="bg-[#CCF0EE]/90 text-[8px] font-medium leading-relaxed text-[#101820]/70 backdrop-blur-sm sm:text-[9px]">
              {disclaimerText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
