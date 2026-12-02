/**
 * Círculo Oficial de Aliados Comerciales — página PRIVADA por invitación.
 *
 * Acceso solo por link personal (/aliados/<token>): el token identifica a un
 * aliado activo en la tabla `allies`. Token inválido, inexistente o revocado
 * => 404 idéntico (no se filtra cuál de los tres fue). Ni indexable ni
 * cacheable (ver metadata + headers en next.config.ts + sw.ts).
 *
 * Contenido: A) comisiones, B) protocolo de venta y entrega, C) catálogo y
 * recursos. Copy del planteamiento de Rafael Prato (2026-09-29).
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import Image from "next/image";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveAllyByToken } from "@/lib/allies/token";
import { ALLY_CONTACTS, CATALOG_PDF_URL } from "@/lib/allies/config";
import { PackageForm } from "./package-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Círculo de Aliados · Gerardo Campos",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

const waHref = (phone: string, text: string) =>
  `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

const usd = (n: number) =>
  new Intl.NumberFormat("es", { maximumFractionDigits: 0 }).format(n);

export default async function AllyPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const ally = await getActiveAllyByToken(token);
  if (!ally) notFound();

  const admin = createAdminClient();

  after(async () => {
    await admin
      .from("allies")
      .update({
        last_seen_at: new Date().toISOString(),
        visit_count: ally.visit_count + 1,
      })
      .eq("id", ally.id);
  });

  const { data: works } = await admin
    .from("works")
    .select(
      "id, slug, title_es, year, primary_image_url, price_usd, price_display",
    )
    .eq("artist_id", ally.artist_id)
    .eq("is_published", true)
    .eq("status", "available")
    .order("created_at", { ascending: false });

  const contacts = ALLY_CONTACTS.filter((c) => c.phone);
  const reserveContact = contacts[0];
  const pct = Number(ally.commission_pct);
  const pctLabel = Number.isInteger(pct) ? String(pct) : pct.toFixed(1);
  const since = new Date(ally.created_at).toLocaleDateString("es", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-dvh bg-gce-structure text-bone">
      {/* ============ ENCABEZADO / BIENVENIDA ============ */}
      <header className="border-b-2 border-gce-concrete/15">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-5">
          <Image
            src="/brand/gerardo-campos/logo-horizontal-white.png"
            alt="Gerardo Campos Estudio"
            width={160}
            height={160}
            priority
            className="h-12 w-auto shrink-0"
          />
          <span className="eyebrow text-bone/60">Acceso por invitación</span>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-05.png"
          alt=""
          aria-hidden
          width={1773}
          height={888}
          className="pointer-events-none absolute -right-16 top-10 z-0 hidden h-[360px] w-[360px] rotate-6 object-contain opacity-15 sm:block"
        />
        <div className="relative z-10 mx-auto max-w-5xl px-6 py-16 sm:py-24">
          <div className="eyebrow text-gce-accent">
            Aliado oficial verificado · desde {since}
          </div>
          <h1 className="display mt-4 text-5xl leading-[0.95] text-bone sm:text-7xl">
            Círculo oficial de aliados comerciales
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-bone/80">
            Bienvenido, <strong className="text-bone">{ally.name}</strong>.
            Este es el portal exclusivo para aliados oficiales. Aquí
            encontrarás los lineamientos operativos, la estructura de
            beneficios y los recursos necesarios para gestionar tus ventas.
          </p>
          <p className="mt-4 max-w-2xl text-sm text-bone/55">
            Este enlace es personal e intransferible: confirma que perteneces
            de forma oficial al círculo de aliados de Gerardo Campos.
          </p>
        </div>
      </section>

      {/* ============ A · COMISIONES ============ */}
      <section className="border-t-2 border-gce-concrete/15 bg-gce-structure-soft">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <div className="eyebrow text-gce-accent">A · Remuneración</div>
          <h2 className="display mt-3 text-4xl text-bone sm:text-5xl">
            Estructura de comisiones
          </h2>
          <p className="mt-4 max-w-2xl text-bone/75">
            Como aliado comercial verificado, cuentas con beneficios
            estructurados para cada obra posicionada.
          </p>

          <div className="mt-10 grid gap-8 lg:grid-cols-[auto_1fr] lg:items-start">
            <div className="border-2 border-gce-accent p-8 gce-badge">
              <div className="display text-7xl leading-none text-gce-accent">
                {pctLabel}%
              </div>
              <div className="eyebrow mt-3 text-bone/70">
                sobre el valor final de la pieza
              </div>
            </div>

            <dl className="space-y-6">
              <div>
                <dt className="eyebrow text-bone/60">Porcentaje de comisión</dt>
                <dd className="mt-1 text-bone/85">
                  La comisión estándar para nuestros aliados comerciales es del
                  15% sobre el valor final de la pieza. Este porcentaje puede
                  estar sujeto a variaciones en casos excepcionales, los cuales
                  deberán ser previamente conversados y aprobados en persona.
                  {pct !== 15 && (
                    <>
                      {" "}
                      <strong className="text-gce-accent">
                        Tu porcentaje acordado es {pctLabel}%.
                      </strong>
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-bone/60">Gestión de la venta final</dt>
                <dd className="mt-1 text-bone/85">
                  Para garantizar el estándar de atención, el cierre y la
                  gestión de la venta final serán llevados a cabo
                  exclusivamente por Gerardo Campos o, en su ausencia, por
                  Rafael Prato.
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-bone/60">
                  Condiciones para el pago de comisión
                </dt>
                <dd className="mt-1 text-bone/85">
                  Al facilitar una venta, el aliado debe notificar su
                  participación y proporcionar sus datos bancarios
                  actualizados. La transferencia de la remuneración se ejecutará{" "}
                  <strong className="text-bone">5 días hábiles</strong> después
                  de que el estudio haya recibido y confirmado el 100% del pago
                  de la obra por parte del cliente.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ============ B · PROTOCOLO ============ */}
      <section className="border-t-2 border-gce-concrete/15">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <div className="eyebrow text-gce-accent">B · Protocolo</div>
          <h2 className="display mt-3 text-4xl text-bone sm:text-5xl">
            Venta y entrega de obra
          </h2>
          <p className="mt-4 max-w-2xl text-bone/75">
            Para asegurar una experiencia impecable para el cliente final y
            mantener el control exacto del inventario, es indispensable seguir
            este flujo operativo.
          </p>

          <ol className="mt-10 space-y-6">
            <li className="grid gap-4 border-2 border-gce-concrete/20 p-6 sm:grid-cols-[auto_1fr] sm:gap-8">
              <span className="display text-5xl leading-none text-gce-accent">1</span>
              <div>
                <h3 className="text-lg font-bold text-bone">Reserva de la obra</h3>
                <p className="mt-2 text-bone/80">
                  Toda solicitud de reserva debe notificarse de forma inmediata
                  y directa al número telefónico personal de Gerardo Campos o de
                  Rafael Prato. Esta es la única vía oficial para bloquear la
                  pieza y retirarla de la disponibilidad general.
                </p>
                {contacts.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {contacts.map((c) => (
                      <a
                        key={c.name}
                        href={waHref(
                          c.phone,
                          `Hola ${c.name.split(" ")[0]}, soy ${ally.name}, aliado oficial. Quiero reservar una obra.`,
                        )}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex h-11 items-center bg-gce-accent px-5 text-xs font-bold uppercase tracking-[0.16em] text-gce-structure transition hover:bg-gce-canvas gce-badge"
                      >
                        WhatsApp · {c.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </li>
            <li className="grid gap-4 border-2 border-gce-concrete/20 p-6 sm:grid-cols-[auto_1fr] sm:gap-8">
              <span className="display text-5xl leading-none text-gce-accent">2</span>
              <div>
                <h3 className="text-lg font-bold text-bone">Cobro al cliente</h3>
                <p className="mt-2 text-bone/80">
                  El pago de la obra por parte del cliente debe realizarse de
                  forma directa al estudio.
                </p>
              </div>
            </li>
            <li className="grid gap-4 border-2 border-gce-concrete/20 p-6 sm:grid-cols-[auto_1fr] sm:gap-8">
              <span className="display text-5xl leading-none text-gce-accent">3</span>
              <div>
                <h3 className="text-lg font-bold text-bone">
                  Logística y tiempos de entrega
                </h3>
                <p className="mt-2 text-bone/80">
                  El tiempo máximo estipulado para la entrega de la obra es de{" "}
                  <strong className="text-bone">5 días hábiles</strong>,
                  dependiendo de la ubicación del cliente y los requerimientos
                  logísticos. Este lapso podrá aumentar si la pieza adquirida
                  requiere un proceso de instalación especializada en el
                  espacio.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* ============ C · CATÁLOGO Y RECURSOS ============ */}
      <section className="border-t-2 border-gce-concrete/15 bg-gce-structure-soft">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <div className="eyebrow text-gce-accent">C · Recursos</div>
          <h2 className="display mt-3 text-4xl text-bone sm:text-5xl">
            Catálogo y recursos gráficos
          </h2>
          <p className="mt-4 max-w-2xl text-bone/75">
            Todas las herramientas visuales para ofrecer las obras manteniendo
            los estándares de presentación de la marca.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href={CATALOG_PDF_URL}
              download
              className="inline-flex h-12 items-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas gce-badge"
            >
              Descargar catálogo en PDF
            </a>
            <span className="text-sm text-bone/55">
              Archivo optimizado para distribuirlo digitalmente a tus clientes
              potenciales.
            </span>
          </div>

          <h3 className="display mt-16 text-3xl text-bone">
            Obras disponibles ahora
          </h3>
          <p className="mt-2 text-sm text-bone/55">
            Catálogo actualizado en tiempo real ({works?.length ?? 0} obras).
            Antes de ofrecer una pieza, confirma su disponibilidad reservándola
            con Gerardo o Rafael.
          </p>

          {!works || works.length === 0 ? (
            <div className="mt-8 border-2 border-dashed border-gce-concrete/30 p-8 text-center text-bone/60">
              No hay obras disponibles en este momento.
            </div>
          ) : (
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {works.map((w) => {
                const price =
                  w.price_display === "public" && w.price_usd && w.price_usd > 0
                    ? Number(w.price_usd)
                    : null;
                return (
                  <li key={w.id} className="flex flex-col border-2 border-gce-concrete/20">
                    <div className="relative aspect-[4/5] bg-gce-structure">
                      {w.primary_image_url && (
                        <Image
                          src={w.primary_image_url}
                          alt={w.title_es}
                          fill
                          sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 46vw"
                          className="object-contain p-2"
                        />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-1 p-3">
                      <div className="text-sm font-bold text-bone">{w.title_es}</div>
                      <div className="text-xs text-bone/55">{w.year}</div>
                      {price && (
                        <div className="mt-1 text-xs text-bone/80">
                          USD {usd(price)}
                          <span className="text-gce-accent">
                            {" "}
                            · tu comisión ≈ USD {usd((price * pct) / 100)}
                          </span>
                        </div>
                      )}
                      {reserveContact && (
                        <a
                          href={waHref(
                            reserveContact.phone,
                            `Hola ${reserveContact.name.split(" ")[0]}, soy ${ally.name}, aliado oficial. Quiero reservar la obra "${w.title_es}".`,
                          )}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-gce-accent hover:text-bone"
                        >
                          Reservar →
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <h3 className="display text-3xl text-bone">Material de apoyo físico</h3>
              <p className="mt-3 text-bone/75">
                Como aliado oficial, puedes solicitar herramientas tangibles
                para potenciar tus gestiones de venta y representación: catálogo
                físico impreso, stickers oficiales y merchandising exclusivo.
              </p>
            </div>
            <PackageForm token={token} />
          </div>
        </div>
      </section>

      <footer className="border-t-2 border-gce-concrete/15 bg-gce-structure">
        <div className="mx-auto max-w-5xl px-6 py-10 text-center text-sm text-bone/55">
          Gerardo Campos Estudio · Círculo de aliados comerciales · Caracas
        </div>
      </footer>
    </div>
  );
}
