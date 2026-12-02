"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { getArtistBySlug } from "@/lib/public/artist-data";
import { getPaymentProvider } from "@/lib/payments";
import { payMethodLabel } from "@/lib/payments/instructions";
import { sendEmail } from "@/lib/email/client";

const ITEM = z.object({
  workId: z.string().uuid(),
  title: z.string(),
  priceUsd: z.coerce.number().min(0),
});

const schema = z.object({
  artist_slug: z.string(),
  buyer_name: z.string().min(1).max(160),
  buyer_email: z.string().email(),
  buyer_phone: z.string().max(40).optional().nullable(),
  buyer_id: z.string().max(40).optional().nullable(),
  buyer_country: z.string().max(80).optional().nullable(),
  shipping_line: z.string().max(300).optional().nullable(),
  shipping_city: z.string().max(120).optional().nullable(),
  shipping_zip: z.string().max(40).optional().nullable(),
  payment_method: z.enum([
    "pago_movil",
    "transferencia_zelle",
    "binance",
    "efectivo",
  ]),
  notes: z.string().max(1000).optional().nullable(),
  accept_terms: z.literal("on"),
  items: z.array(ITEM).min(1),
});

export async function submitCheckout(input: {
  artistSlug: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerId: string;
  buyerCountry: string;
  shippingLine: string;
  shippingCity: string;
  shippingZip: string;
  paymentMethod: string;
  notes: string;
  acceptTerms: boolean;
  items: { workId: string; title: string; priceUsd: number }[];
}) {
  const parsed = schema.safeParse({
    artist_slug: input.artistSlug,
    buyer_name: input.buyerName,
    buyer_email: input.buyerEmail,
    buyer_phone: input.buyerPhone || null,
    buyer_id: input.buyerId || null,
    buyer_country: input.buyerCountry || null,
    shipping_line: input.shippingLine || null,
    shipping_city: input.shippingCity || null,
    shipping_zip: input.shippingZip || null,
    payment_method: input.paymentMethod,
    notes: input.notes || null,
    accept_terms: input.acceptTerms ? "on" : "",
    items: input.items,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const artist = await getArtistBySlug(parsed.data.artist_slug);
  if (!artist) return { error: "Artist not found" };

  const admin = createAdminClient();

  // Una obra por orden (regla del addendum: obras únicas). Si vienen varias,
  // creamos varios pedidos vinculados al mismo buyer.
  const provider = getPaymentProvider();
  const orderIds: string[] = [];
  const totalUsd = parsed.data.items.reduce((s, i) => s + i.priceUsd, 0);
  const methodLabel = payMethodLabel(parsed.data.payment_method);

  // Guardamos método de pago + cédula + notas del comprador en `notes`
  // (no hay columnas dedicadas y no podemos alterar el esquema).
  const orderNotes = [
    `Método de pago: ${methodLabel}`,
    parsed.data.buyer_id ? `Cédula/ID: ${parsed.data.buyer_id}` : null,
    parsed.data.notes ? `Notas: ${parsed.data.notes}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  for (const item of parsed.data.items) {
    const { data: order, error } = await admin
      .from("orders")
      .insert({
        artist_id: artist.id,
        work_id: item.workId,
        buyer_name: parsed.data.buyer_name,
        buyer_email: parsed.data.buyer_email,
        buyer_phone: parsed.data.buyer_phone,
        buyer_country: parsed.data.buyer_country,
        shipping_address: {
          line: parsed.data.shipping_line,
          city: parsed.data.shipping_city,
          zip: parsed.data.shipping_zip,
        },
        amount_usd: item.priceUsd,
        status: "pending",
        payment_provider: provider.name,
        notes: orderNotes,
      })
      .select("id")
      .single();
    if (error || !order) {
      return { error: error?.message ?? "No se pudo crear el pedido" };
    }
    orderIds.push(order.id);
  }

  // Referencia corta para mostrarle al comprador (ej. GC-1A2B3C4D)
  const orderRef = orderIds[0]
    ? `GC-${orderIds[0].replace(/-/g, "").slice(0, 8).toUpperCase()}`
    : null;

  // Email al artista
  await sendEmail({
    to: artist.email,
    subject: `Nuevo pedido — ${parsed.data.buyer_name} (USD ${totalUsd})`,
    text:
      `Te llegó un nuevo pedido desde la tienda.\n\n` +
      `Comprador: ${parsed.data.buyer_name} <${parsed.data.buyer_email}>\n` +
      (parsed.data.buyer_phone ? `Teléfono: ${parsed.data.buyer_phone}\n` : "") +
      (parsed.data.buyer_id ? `Cédula/ID: ${parsed.data.buyer_id}\n` : "") +
      (parsed.data.buyer_country ? `País: ${parsed.data.buyer_country}\n` : "") +
      `Método de pago elegido: ${methodLabel}\n` +
      (parsed.data.notes ? `Notas: ${parsed.data.notes}\n` : "") +
      `\nObras:\n` +
      parsed.data.items
        .map((i) => `  - ${i.title}  (USD ${i.priceUsd})`)
        .join("\n") +
      `\n\nTotal: USD ${totalUsd}\n\n` +
      `Coordina pago y envío con el comprador.`,
    html: `<p>Te llegó un nuevo pedido.</p>
<p><strong>Comprador:</strong> ${parsed.data.buyer_name} &lt;${parsed.data.buyer_email}&gt;</p>
<ul>${parsed.data.items.map((i) => `<li>${i.title} — USD ${i.priceUsd}</li>`).join("")}</ul>
<p><strong>Total:</strong> USD ${totalUsd}</p>`,
    replyTo: parsed.data.buyer_email,
  });

  // Email al comprador
  await sendEmail({
    to: parsed.data.buyer_email,
    subject: `Recibimos tu pedido — ${artist.name}`,
    text:
      `Hola ${parsed.data.buyer_name},\n\n` +
      `Recibimos tu solicitud de compra. ${artist.name} te contactará para coordinar pago y envío.\n\n` +
      `Resumen:\n` +
      parsed.data.items
        .map((i) => `  - ${i.title}  (USD ${i.priceUsd})`)
        .join("\n") +
      `\n\nTotal: USD ${totalUsd}\n\n` +
      `Cualquier consulta, escríbeme a ${artist.email}.\n\n` +
      `— ${artist.name}`,
    html: `<p>Hola ${parsed.data.buyer_name},</p>
<p>Recibimos tu solicitud de compra. <strong>${artist.name}</strong> te contactará para coordinar pago y envío.</p>
<ul>${parsed.data.items.map((i) => `<li>${i.title} — USD ${i.priceUsd}</li>`).join("")}</ul>
<p>Total: USD ${totalUsd}</p>
<p>Por cualquier consulta: <a href="mailto:${artist.email}">${artist.email}</a></p>`,
    replyTo: artist.email,
  });

  return { success: true, orderIds, orderRef };
}
