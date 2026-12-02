/**
 * Aliados comerciales — invitaciones a la página privada /aliados/<token>.
 * Alta de aliados, link de invitación (copiar / regenerar), activar o
 * desactivar acceso, comisión por aliado y solicitudes de paquete gráfico.
 */
import { requireArtist } from "@/lib/admin/get-artist";
import { Badge } from "@/components/ui/badge";
import { DEFAULT_COMMISSION_PCT, PACKAGE_ITEMS } from "@/lib/allies/config";
import {
  CreateAllyForm,
  CopyLink,
  AllyActions,
  RequestActions,
} from "./allies-ui";

export const metadata = { title: "Aliados · Admin" };

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  sent: "Enviado",
  cancelled: "Cancelado",
};

export default async function AlliesPage() {
  const { db, artist } = await requireArtist();

  const [{ data: allies }, { data: requests }] = await Promise.all([
    db
      .from("allies")
      .select("*")
      .eq("artist_id", artist.id)
      .order("created_at", { ascending: false }),
    db
      .from("ally_requests")
      .select("*, allies(name)")
      .eq("artist_id", artist.id)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "https://gerardo-campos-estudio.vercel.app";
  const pendingCount = (requests ?? []).filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Aliados comerciales</h1>
        <p className="text-sm text-neutral-500">
          Cada aliado tiene su propio link privado al Círculo de Aliados. Solo
          quien tenga el link puede entrar; si desactivas el acceso o
          regeneras el link, el anterior deja de funcionar al instante.
        </p>
      </header>

      <CreateAllyForm defaultPct={DEFAULT_COMMISSION_PCT} />

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Aliados ({allies?.length ?? 0})</h2>
        {!allies || allies.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
            Aún no has invitado a ningún aliado.
          </div>
        ) : (
          <ul className="space-y-3">
            {allies.map((a) => {
              const url = `${appUrl}/aliados/${a.token}`;
              return (
                <li
                  key={a.id}
                  className="space-y-3 rounded-lg border border-neutral-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{a.name}</span>
                        <Badge variant={a.is_active ? "default" : "outline"} className="text-[10px]">
                          {a.is_active ? "Acceso activo" : "Acceso desactivado"}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          Comisión {Number(a.commission_pct)}%
                        </Badge>
                      </div>
                      <div className="mt-1 text-xs text-neutral-500">
                        {a.contact ? `${a.contact} · ` : ""}
                        {a.visit_count > 0
                          ? `${a.visit_count} visitas · última ${new Date(a.last_seen_at!).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })}`
                          : "Aún no ha abierto su link"}
                      </div>
                      {a.notes && (
                        <div className="mt-1 text-xs text-neutral-400">{a.notes}</div>
                      )}
                    </div>
                    <CopyLink url={url} />
                  </div>
                  <AllyActions
                    id={a.id}
                    isActive={a.is_active}
                    commissionPct={Number(a.commission_pct)}
                    name={a.name}
                    contact={a.contact}
                    notes={a.notes}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">
          Solicitudes de paquete gráfico
          {pendingCount > 0 && (
            <span className="ml-2 rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] text-white">
              {pendingCount} pendientes
            </span>
          )}
        </h2>
        {!requests || requests.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
            Sin solicitudes todavía.
          </div>
        ) : (
          <ul className="space-y-3">
            {requests.map((r) => {
              const ally = Array.isArray(r.allies) ? r.allies[0] : r.allies;
              const items = r.items
                .map((v) => PACKAGE_ITEMS.find((i) => i.value === v)?.label ?? v)
                .join(", ");
              return (
                <li
                  key={r.id}
                  className="space-y-2 rounded-lg border border-neutral-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{ally?.name ?? "Aliado"}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {STATUS_LABEL[r.status] ?? r.status}
                      </Badge>
                    </div>
                    <time className="text-[10px] text-neutral-400">
                      {new Date(r.created_at).toLocaleString("es", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </time>
                  </div>
                  <div className="text-sm text-neutral-700">{items}</div>
                  <div className="text-xs text-neutral-500">
                    Envío a: {r.shipping_address}
                    {r.contact_phone ? ` · Tel: ${r.contact_phone}` : ""}
                  </div>
                  {r.notes && (
                    <div className="text-xs text-neutral-400">{r.notes}</div>
                  )}
                  <RequestActions id={r.id} status={r.status} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
