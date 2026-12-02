/**
 * Página pública del CERTIFICADO — la que abre el NFC/QR.
 *
 * Pieza manifiesto. Estética GCE oficial (paleta BRAND.md):
 * - VÁLIDO   → gce-accent teal (#00B2A9)
 * - INVÁLIDO → gce-magenta (#7F0D63, único uso por pantalla)
 *
 * URL: /passport/[artist]/[work]?token=...
 */
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { createHash } from "node:crypto";
import Image from "next/image";
import QRCode from "qrcode";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CertificatePayload,
  verifyPayload,
} from "@/lib/crypto/certificate";
import { CertificateCard } from "@/components/public/certificate-card";
import { buildCertificateFields } from "@/lib/public/certificate-fields";

export const dynamic = "force-dynamic";

type PageParams = Promise<{ artist: string; work: string }>;
type SearchParams = Promise<{ token?: string }>;

async function loadAndVerify(
  artistSlug: string,
  workSlug: string,
  token: string | undefined,
  ipHash: string,
  ua: string | null,
) {
  const admin = createAdminClient();

  const { data: artist } = await admin
    .from("artists")
    .select("id, slug, name, primary_color, signature_image_url, instagram, email")
    .eq("slug", artistSlug)
    .maybeSingle();
  if (!artist) return null;

  const { data: work } = await admin
    .from("works")
    .select(
      "id, slug, title_es, title_en, year, technique, primary_image_url, is_certified, certificate_payload, certificate_signature, certified_at, registry_seq, collections(name_es, name_en)",
    )
    .eq("artist_id", artist.id)
    .eq("slug", workSlug)
    .maybeSingle();
  if (!work) return null;

  const { data: ownerships } = await admin
    .from("ownership_records")
    .select(
      "acquired_at, released_at, acquired_from, acquired_via, owners(name, country, is_anonymous)",
    )
    .eq("work_id", work.id)
    .order("acquired_at", { ascending: true });

  let valid = false;
  let payload: CertificatePayload | null = null;
  if (work.is_certified && work.certificate_payload && work.certificate_signature) {
    payload = work.certificate_payload as CertificatePayload;
    const r = await verifyPayload(payload, work.certificate_signature);
    valid = r.valid;
  }

  let tokenValid: boolean | null = null;
  if (token) {
    const { data: t } = await admin
      .from("tokens")
      .select("is_active")
      .eq("work_id", work.id)
      .eq("uid", token)
      .maybeSingle();
    tokenValid = !!t?.is_active;
  }

  await admin.from("verifications").insert({
    work_id: work.id,
    is_valid: valid,
    token_value: token ?? null,
    ip_hash: ipHash,
    user_agent: ua,
  });

  return { artist, work, valid, payload, ownerships: ownerships ?? [], tokenValid };
}

function truncate(s: string, head = 12, tail = 8) {
  if (!s) return "";
  if (s.length <= head + tail + 3) return s;
  return `${s.slice(0, head)}…${s.slice(-tail)}`;
}

export default async function PassportPage({
  params,
  searchParams,
}: {
  params: PageParams;
  searchParams: SearchParams;
}) {
  const { artist: artistSlug, work: workSlug } = await params;
  const { token } = await searchParams;

  const hdrs = await headers();
  const ipRaw = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = createHash("sha256").update(ipRaw).digest("hex").slice(0, 32);
  const ua = hdrs.get("user-agent")?.slice(0, 500) ?? null;

  const data = await loadAndVerify(artistSlug, workSlug, token, ipHash, ua);
  if (!data) notFound();

  const { artist, work, valid, payload, ownerships } = data;
  const current = ownerships.find((o) => !o.released_at);
  const history = ownerships.filter((o) => o.released_at);

  const isInvalid = work.is_certified && !valid;

  // ============ Datos para la tarjeta de certificado (Ficha Técnica y Diseño UI) ============
  const collection = Array.isArray(work.collections)
    ? work.collections[0]
    : (work.collections as { name_es: string; name_en: string } | null);

  const fields = buildCertificateFields({
    artistName: artist.name,
    workTitle: work.title_es,
    workYear: work.year,
    workTechnique: work.technique,
    isCertified: work.is_certified,
    certifiedAt: work.certified_at,
    registrySeq: work.registry_seq,
    collectionNameEs: collection?.name_es ?? null,
    payload,
  });
  const {
    registryId,
    collectionLabel,
    dimensionsLabel,
    editionLabel,
    issuedDateLabel,
    legalText,
    disclaimerText,
  } = fields;

  const passportUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "https://gerardo-campos-estudio.vercel.app"}/passport/${artist.slug}/${work.slug}`;
  const qrDataUrl = work.is_certified
    ? await QRCode.toDataURL(passportUrl, {
        margin: 1,
        width: 200,
        color: { dark: "#101820", light: "#FFFFFF" },
      })
    : null;

  return (
    <div className="passport-root min-h-dvh bg-gce-structure text-bone">
      {/* ============ ESTADO VERIFICACIÓN — banda full-width ============ */}
      <section
        className={
          valid
            ? "relative w-full bg-gce-accent"
            : isInvalid
              ? "relative w-full"
              : "relative w-full border-b-2 border-gce-concrete/15 bg-gce-structure-soft"
        }
        style={isInvalid ? { backgroundColor: "#7F0D63" } : undefined}
      >
        <div className="mx-auto flex max-w-5xl items-center gap-5 px-6 py-6 sm:py-8">
          {valid && (
            <Image
              src="/brand/gerardo-campos/logo-badge-color.png"
              alt="Sello GCE"
              width={64}
              height={64}
              className="h-14 w-14 sm:h-16 sm:w-16"
              priority
            />
          )}
          <div className="flex flex-col gap-1">
            <div
              className={
                valid
                  ? "eyebrow text-gce-structure"
                  : isInvalid
                    ? "eyebrow text-gce-canvas"
                    : "eyebrow text-bone/75"
              }
            >
              ART PASSPORT · CERTIFICADO ED25519
            </div>
            <div
              className={
                valid
                  ? "display text-3xl text-gce-structure sm:text-4xl"
                  : isInvalid
                    ? "display text-3xl text-gce-canvas sm:text-4xl"
                    : "display text-3xl text-bone sm:text-4xl"
              }
            >
              {valid
                ? "CERTIFICADO VÁLIDO"
                : isInvalid
                  ? "FIRMA NO VERIFICADA"
                  : "OBRA SIN CERTIFICAR"}
            </div>
          </div>
        </div>
      </section>

      {/* ============ CERTIFICADO — tarjeta oficial (Ficha Técnica y Diseño UI) ============ */}
      {work.is_certified && payload ? (
        <section className="relative overflow-hidden bg-gce-structure py-12 sm:py-20 print:!p-0">
          <div className="relative z-10 mx-auto max-w-[1123px] px-4">
            <CertificateCard
              title={work.title_es}
              registryId={registryId}
              collectionLabel={collectionLabel}
              year={work.year}
              technique={work.technique}
              dimensionsLabel={dimensionsLabel}
              editionLabel={editionLabel}
              issuedDateLabel={issuedDateLabel}
              place={fields.place}
              imageUrl={work.primary_image_url}
              imageAlt={work.title_es}
              qrDataUrl={qrDataUrl}
              legalText={legalText}
              disclaimerText={disclaimerText}
            />
            <div className="mt-8 flex justify-center print:hidden">
              <a
                href={`/api/certificate/${artist.slug}/${work.slug}/pdf`}
                download
                className="inline-flex h-12 items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas gce-badge"
              >
                Descargar PDF
              </a>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden bg-gce-structure">
          <Image
            src="/brand/gerardo-campos/stickers/STICKER-05.png"
            alt=""
            width={1773}
            height={888}
            aria-hidden
            className="pointer-events-none absolute -right-16 top-12 z-0 h-[420px] w-[420px] rotate-6 object-contain opacity-20"
          />
          <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div className="relative">
              <div className="relative aspect-[4/5] w-full overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge-filled">
                {work.primary_image_url && (
                  <Image
                    src={work.primary_image_url}
                    alt={work.title_es}
                    fill
                    sizes="(min-width: 1024px) 600px, 100vw"
                    className="object-cover"
                    priority
                  />
                )}
                <Image
                  src="/brand/gerardo-campos/logo-isotype-white.png"
                  alt=""
                  aria-hidden
                  width={180}
                  height={180}
                  className="pointer-events-none absolute bottom-6 right-6 h-24 w-24 opacity-25"
                />
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <div className="eyebrow text-gce-accent">
                ART PASSPORT · CERTIFICADO ED25519
              </div>
              <h1 className="display text-5xl text-bone sm:text-7xl text-balance">
                {work.title_es}
              </h1>
              {work.title_en && work.title_en !== work.title_es && (
                <div className="eyebrow text-bone/65">{work.title_en}</div>
              )}
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-bone/85">
                <div className="col-span-1">
                  <dt className="eyebrow text-bone/55">Año</dt>
                  <dd className="display mt-1 text-2xl text-bone">{work.year}</dd>
                </div>
                {work.technique && (
                  <div className="col-span-1">
                    <dt className="eyebrow text-bone/55">Técnica</dt>
                    <dd className="mt-1 text-bone/85">{work.technique}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </section>
      )}

      {/* ============ DATOS FIRMADOS ED25519 ============ */}
      {payload && (
        <section className="relative bg-gce-structure-soft">
          {/* Hoja membretada como background */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 opacity-10"
            style={{
              backgroundImage:
                "url(/brand/gerardo-campos/papeleria/hoja-membretada.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div className="relative z-10 mx-auto max-w-5xl px-6 py-16 sm:py-20">
            <div className="border-2 border-gce-accent/40 bg-gce-structure/85 p-8 gce-badge sm:p-12">
              <div className="eyebrow mb-2 text-gce-accent">Datos firmados</div>
              <h2 className="display mb-8 text-3xl text-bone sm:text-4xl">
                PAYLOAD ED25519
              </h2>

              <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-[max-content_1fr]">
                <dt className="eyebrow text-bone/55">Versión</dt>
                <dd className="text-bone/85">{payload.version}</dd>

                <dt className="eyebrow text-bone/55">Timestamp</dt>
                <dd className="font-mono text-sm text-bone/85">
                  {new Date(payload.certified_at).toLocaleString("es", {
                    dateStyle: "long",
                    timeStyle: "short",
                  })}{" "}
                  UTC
                </dd>

                <dt className="eyebrow text-bone/55">Hash SHA-256</dt>
                <dd className="break-all font-mono text-xs text-bone/75">
                  {payload.image_sha256}
                </dd>

                <dt className="eyebrow text-bone/55">Public key</dt>
                <dd className="break-all font-mono text-xs text-bone/75">
                  {payload.artist.public_key}
                </dd>

                {work.certificate_signature && (
                  <>
                    <dt className="eyebrow text-bone/55">Signature</dt>
                    <dd className="font-mono text-xs text-bone/75">
                      {truncate(String(work.certificate_signature), 20, 12)}
                    </dd>
                  </>
                )}
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`/api/verify?artist=${artist.slug}&work=${work.slug}`}
                  className="border-2 border-gce-canvas/30 px-7 py-3 text-sm font-bold uppercase tracking-[0.18em] text-gce-canvas hover:border-gce-accent hover:text-gce-accent"
                >
                  Ver payload completo
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============ ARTISTA — bloque firmado ============ */}
      <section className="bg-gce-structure">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <div className="relative border-2 border-gce-accent bg-gce-structure-soft p-8 gce-badge sm:p-12">
            <div className="grid gap-8 sm:grid-cols-[auto_1fr] sm:items-start">
              <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-full border-2 border-gce-accent/60 bg-gce-structure">
                <Image
                  src="/brand/gerardo-campos/instagram/profile.webp"
                  alt={artist.name}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col gap-4">
                <div className="eyebrow text-gce-accent">Artista certificante</div>
                <h2 className="display text-4xl text-gce-accent sm:text-5xl">
                  {artist.name.toUpperCase()}
                </h2>
                <p className="max-w-xl text-bone/75">
                  Manifiesto en obra. Cada pieza firmada cripto­gráficamente con
                  Ed25519. CREANDO PARA EL FUTURO.
                </p>
                <div className="flex flex-wrap items-center gap-4 text-sm text-bone/65">
                  {artist.instagram && (
                    <a
                      href={`https://instagram.com/${artist.instagram.replace(/^@/, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-gce-accent"
                    >
                      {artist.instagram}
                    </a>
                  )}
                  <a href="/historia" className="hover:text-gce-accent">
                    Ver historia →
                  </a>
                </div>
              </div>
            </div>

            {/* Rúbrica — en mobile el bloque de texto se apila en una sola
                columna y ocupa casi todo el alto de la tarjeta, así que acá
                va en el flujo normal (después del contenido, alineada a la
                derecha); desde sm: sí flota en la esquina, que es donde
                sobra espacio vacío. width/height corregidos a la proporción
                real del archivo (antes 220x80 estiraba la imagen). */}
            <div className="mt-6 flex justify-end sm:mt-0">
              <Image
                src="/brand/gerardo-campos/signature-white.png"
                alt=""
                aria-hidden
                width={211}
                height={80}
                className="pointer-events-none h-12 w-auto opacity-90 sm:absolute sm:-bottom-4 sm:right-6 sm:h-20"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ============ PROPIEDAD ACTUAL ============ */}
      {current && (
        <section className="bg-gce-structure">
          <div className="mx-auto max-w-5xl px-6 pb-8">
            <div className="flex items-center gap-6 border-2 border-gce-accent bg-gce-structure-soft p-8 gce-badge">
              <Image
                src="/brand/gerardo-campos/logo-isotype-color.png"
                alt=""
                width={64}
                height={64}
                className="h-14 w-14 shrink-0"
              />
              <div className="flex flex-col gap-1">
                <div className="eyebrow text-gce-accent">Propietario verificado</div>
                <div className="display text-3xl text-bone sm:text-4xl">
                  {(Array.isArray(current.owners) ? current.owners[0] : current.owners)
                    ?.is_anonymous
                    ? "COLECCIÓN PRIVADA"
                    : (Array.isArray(current.owners)
                        ? current.owners[0]
                        : current.owners
                      )?.name?.toUpperCase()}
                </div>
                <div className="text-sm text-bone/75">
                  Desde{" "}
                  {new Date(current.acquired_at).toLocaleDateString("es", {
                    dateStyle: "long",
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============ HISTORIAL OWNERSHIP ============ */}
      {history.length > 0 && (
        <section className="bg-gce-structure">
          <div className="mx-auto max-w-5xl px-6 pb-16">
            <div className="eyebrow mb-6 text-gce-accent">Historial de propiedad</div>
            <ol className="relative space-y-8 border-l-2 border-gce-accent pl-8">
              {history.map((h, i) => {
                const owner = Array.isArray(h.owners) ? h.owners[0] : h.owners;
                return (
                  <li key={i} className="relative">
                    <span className="absolute -left-[37px] top-1 h-3 w-3 rounded-full bg-gce-accent" />
                    <div className="display text-xl text-bone">
                      {new Date(h.acquired_at).toLocaleDateString("es", {
                        dateStyle: "long",
                      })}
                    </div>
                    <div className="mt-1 text-sm text-bone/75">
                      {owner?.is_anonymous ? "Colección privada" : owner?.name}
                      {h.released_at && (
                        <>
                          {" · hasta "}
                          {new Date(h.released_at).toLocaleDateString("es", {
                            dateStyle: "long",
                          })}
                        </>
                      )}
                    </div>
                    {h.acquired_via && (
                      <div className="mt-1 font-mono text-xs text-bone/55">
                        {truncate(h.acquired_via, 18, 10)}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      {/* ============ WATERMARK MANIFIESTO ============ */}
      <section className="relative overflow-hidden bg-gce-structure">
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-02.png"
          alt=""
          aria-hidden
          width={1773}
          height={888}
          className="pointer-events-none absolute -left-20 top-1/2 z-0 h-[520px] w-[520px] -translate-y-1/2 -rotate-6 object-contain opacity-15"
        />
        <div className="relative z-10 mx-auto max-w-5xl px-6 py-24 text-center">
          <h2 className="display text-5xl text-bone sm:text-7xl text-balance">
            CREANDO PARA EL FUTURO
          </h2>
        </div>
      </section>

      {/* ============ FOOTER CERTIFICADO ============ */}
      <footer className="border-t-2 border-gce-concrete/15 bg-gce-structure-soft">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-6 py-14 text-center">
          <Image
            src="/brand/gerardo-campos/logo-wordmark-badge-color.png"
            alt="Gerardo Campos Estudio"
            width={280}
            height={280}
            className="h-20 w-auto"
          />
          <p className="max-w-md text-sm italic text-bone/75">
            Certificación digital Ed25519 emitida por Gerardo Campos Estudio.
            Caracas · Miami · Argentina.
          </p>
        </div>
      </footer>
    </div>
  );
}

export async function generateMetadata({ params }: { params: PageParams }) {
  const { artist: artistSlug, work: workSlug } = await params;
  const admin = createAdminClient();
  const { data: artist } = await admin
    .from("artists")
    .select("name")
    .eq("slug", artistSlug)
    .maybeSingle();
  const { data: work } = await admin
    .from("works")
    .select("title_es, primary_image_url, technique, year")
    .eq("slug", workSlug)
    .maybeSingle();
  if (!artist || !work) return { title: "Certificado" };
  return {
    title: `${work.title_es} · ${artist.name} · Certificado`,
    description: `Certificado digital de autenticidad de "${work.title_es}" (${work.year}) por ${artist.name}.`,
    openGraph: {
      title: `${work.title_es} · ${artist.name}`,
      description: `Certificado digital de autenticidad`,
      images: work.primary_image_url ? [{ url: work.primary_image_url }] : [],
    },
    robots: { index: false },
  };
}
