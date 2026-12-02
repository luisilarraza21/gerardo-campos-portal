import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata = { title: "Pedidos · Admin" };

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  paid: "Pagado",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export default async function OrdersPage() {
  const { artist } = await requireArtist();
  const admin = createAdminClient();
  const { data: orders } = await admin
    .from("orders")
    .select(
      "id, buyer_name, buyer_email, amount_usd, status, payment_provider, certificate_delivered, created_at, work_id, works(title_es)",
    )
    .eq("artist_id", artist.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Pedidos</h1>
        <p className="text-sm text-neutral-500">
          Solicitudes de compra desde la tienda. Por ahora se gestionan
          manualmente (el cliente te escribe, tú coordinas pago).
        </p>
      </header>

      {!orders || orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay pedidos.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Comprador</TableHead>
                <TableHead>Obra</TableHead>
                <TableHead>Monto</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Pago</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o) => {
                const work = Array.isArray(o.works) ? o.works[0] : o.works;
                return (
                  <TableRow key={o.id}>
                    <TableCell className="text-neutral-500 text-xs">
                      {new Date(o.created_at).toLocaleDateString("es")}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{o.buyer_name}</div>
                      <div className="text-xs text-neutral-500">
                        {o.buyer_email}
                      </div>
                    </TableCell>
                    <TableCell className="text-neutral-500">
                      {work?.title_es ?? "—"}
                    </TableCell>
                    <TableCell>USD {o.amount_usd}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {STATUS_LABEL[o.status] ?? o.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-neutral-500">
                      {o.payment_provider}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
