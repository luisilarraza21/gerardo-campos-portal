/**
 * Emails de reserva de experiencia (modelo Calendly).
 *
 * Hereda el patrón de reservation.ts: ICS METHOD:REQUEST hace que Gmail
 * auto-agregue el evento al calendar del destinatario sin OAuth.
 */
import { buildIcsInvitation } from "./reservation";

export function buildBookingEmail(input: {
  name: string;
  email: string;
  experienceTitle: string;
  startsAt: Date;
  endsAt: Date;
  bookingCode: string;
  attendees: number;
  requiresPayment: boolean;
  priceTotal: number;
  artistName: string;
  artistEmail: string | null;
  whatIncludes?: string | null;
}) {
  const dateStr = input.startsAt.toLocaleString("es-VE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const subject = `Reserva confirmada: ${input.experienceTitle} · ${input.bookingCode}`;

  const text = [
    `Hola ${input.name},`,
    ``,
    `Tu reserva fue confirmada.`,
    ``,
    `Experiencia: ${input.experienceTitle}`,
    `Fecha: ${dateStr}`,
    `Código: ${input.bookingCode}`,
    `Asistentes: ${input.attendees}`,
    input.requiresPayment
      ? `Total: USD ${input.priceTotal.toFixed(2)} — ${input.artistName} te contactará para coordinar el pago.`
      : `Sin costo.`,
    input.whatIncludes ? `\nIncluye: ${input.whatIncludes}` : "",
    ``,
    `Adjuntamos el .ics para que se agregue automáticamente a tu calendario.`,
    ``,
    `— ${input.artistName}`,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `<!doctype html><html><body style="font-family:Georgia,serif;background:#f5ecd9;padding:24px;color:#2a1f0d">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:32px;border:1px solid #e8d9b8">
<div style="font-size:11px;text-transform:uppercase;letter-spacing:0.18em;color:#a3531e;margin-bottom:8px">Reserva confirmada</div>
<h1 style="font-size:24px;margin:0 0 16px;color:#2a1f0d">${input.experienceTitle}</h1>
<p style="margin:0 0 8px;font-size:16px">Hola <strong>${input.name}</strong>,</p>
<p style="margin:0 0 16px">Tu reserva con <strong>${input.artistName}</strong> fue confirmada. Te esperamos.</p>
<table style="width:100%;border-collapse:collapse;margin:16px 0">
<tr><td style="padding:6px 0;color:#7a6a4c;font-size:12px;text-transform:uppercase;letter-spacing:0.1em">Fecha</td><td style="padding:6px 0">${dateStr}</td></tr>
<tr><td style="padding:6px 0;color:#7a6a4c;font-size:12px;text-transform:uppercase;letter-spacing:0.1em">Código</td><td style="padding:6px 0;font-family:monospace;font-weight:bold">${input.bookingCode}</td></tr>
<tr><td style="padding:6px 0;color:#7a6a4c;font-size:12px;text-transform:uppercase;letter-spacing:0.1em">Asistentes</td><td style="padding:6px 0">${input.attendees}</td></tr>
${input.requiresPayment ? `<tr><td style="padding:6px 0;color:#7a6a4c;font-size:12px;text-transform:uppercase;letter-spacing:0.1em">Total</td><td style="padding:6px 0;color:#a3531e;font-weight:bold">USD ${input.priceTotal.toFixed(2)}</td></tr>` : ""}
</table>
${input.requiresPayment ? `<p style="background:#f5e9c8;padding:12px;border-radius:8px;font-size:14px;margin:16px 0">${input.artistName} te contactará para coordinar el pago.</p>` : ""}
${input.whatIncludes ? `<div style="margin:16px 0"><div style="font-size:11px;text-transform:uppercase;letter-spacing:0.16em;color:#5a7a4a;margin-bottom:4px">Incluye</div><div>${input.whatIncludes}</div></div>` : ""}
<p style="font-size:13px;color:#5a4a30;margin-top:24px">Adjuntamos un archivo .ics para que se agregue automáticamente a tu calendario.</p>
<p style="margin-top:24px;font-style:italic;color:#a3531e">— ${input.artistName}</p>
</div></body></html>`;

  const ics = buildIcsInvitation({
    uid: `${input.bookingCode}@innova-art-passport`,
    summary: input.experienceTitle,
    description: `Reserva ${input.bookingCode} · ${input.artistName}`,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    organizerName: input.artistName,
    organizerEmail: input.artistEmail ?? "no-reply@innova-art-passport.app",
    attendeeName: input.name,
    attendeeEmail: input.email,
  });

  return { subject, text, html, ics };
}

export function buildArtistBookingNotice(input: {
  artistName: string;
  artistEmail: string | null;
  experienceTitle: string;
  startsAt: Date;
  endsAt: Date;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string | null;
  attendees: number;
  bookingCode: string;
  message: string | null;
  priceTotal: number;
  requiresPayment: boolean;
}) {
  const dateStr = input.startsAt.toLocaleString("es-VE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const subject = `Nueva reserva: ${input.experienceTitle} · ${input.attendeeName} · ${input.bookingCode}`;

  const text = [
    `Nueva reserva en tu agenda:`,
    ``,
    `Experiencia: ${input.experienceTitle}`,
    `Fecha: ${dateStr}`,
    `Cliente: ${input.attendeeName} <${input.attendeeEmail}>`,
    input.attendeePhone ? `Teléfono: ${input.attendeePhone}` : "",
    `Asistentes: ${input.attendees}`,
    `Código: ${input.bookingCode}`,
    input.requiresPayment
      ? `Pago pendiente: USD ${input.priceTotal.toFixed(2)}`
      : `Sin costo.`,
    input.message ? `\nMensaje del cliente:\n${input.message}` : "",
    ``,
    `El .ics adjunto se agrega automáticamente a tu Google Calendar.`,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `<!doctype html><html><body style="font-family:Georgia,serif;background:#f5ecd9;padding:24px;color:#2a1f0d">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:32px;border:1px solid #e8d9b8">
<div style="font-size:11px;text-transform:uppercase;letter-spacing:0.18em;color:#a3531e;margin-bottom:8px">Nueva reserva</div>
<h1 style="font-size:24px;margin:0 0 16px;color:#2a1f0d">${input.experienceTitle}</h1>
<table style="width:100%;border-collapse:collapse;margin:16px 0">
<tr><td style="padding:6px 0;color:#7a6a4c;font-size:12px;text-transform:uppercase;letter-spacing:0.1em">Cuándo</td><td style="padding:6px 0">${dateStr}</td></tr>
<tr><td style="padding:6px 0;color:#7a6a4c;font-size:12px;text-transform:uppercase;letter-spacing:0.1em">Cliente</td><td style="padding:6px 0"><strong>${input.attendeeName}</strong><br><a href="mailto:${input.attendeeEmail}">${input.attendeeEmail}</a>${input.attendeePhone ? `<br>${input.attendeePhone}` : ""}</td></tr>
<tr><td style="padding:6px 0;color:#7a6a4c;font-size:12px;text-transform:uppercase;letter-spacing:0.1em">Asistentes</td><td style="padding:6px 0">${input.attendees}</td></tr>
<tr><td style="padding:6px 0;color:#7a6a4c;font-size:12px;text-transform:uppercase;letter-spacing:0.1em">Código</td><td style="padding:6px 0;font-family:monospace;font-weight:bold">${input.bookingCode}</td></tr>
${input.requiresPayment ? `<tr><td style="padding:6px 0;color:#7a6a4c;font-size:12px;text-transform:uppercase;letter-spacing:0.1em">Pago</td><td style="padding:6px 0;color:#a3531e;font-weight:bold">USD ${input.priceTotal.toFixed(2)} pendiente</td></tr>` : ""}
</table>
${input.message ? `<div style="margin:16px 0;padding:12px;background:#f5e9c8;border-radius:8px"><div style="font-size:11px;text-transform:uppercase;letter-spacing:0.16em;color:#a3531e;margin-bottom:4px">Mensaje</div><div>${input.message.replace(/\n/g, "<br>")}</div></div>` : ""}
<p style="font-size:13px;color:#5a4a30;margin-top:24px">El archivo .ics adjunto se agrega automáticamente a tu Google Calendar.</p>
</div></body></html>`;

  const ics = buildIcsInvitation({
    uid: `${input.bookingCode}@innova-art-passport`,
    summary: `${input.experienceTitle} · ${input.attendeeName}`,
    description: `Reserva ${input.bookingCode}\nCliente: ${input.attendeeName} <${input.attendeeEmail}>${input.attendeePhone ? `\nTel: ${input.attendeePhone}` : ""}${input.message ? `\n\n${input.message}` : ""}`,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    organizerName: input.artistName,
    organizerEmail: input.artistEmail ?? "no-reply@innova-art-passport.app",
    attendeeName: input.attendeeName,
    attendeeEmail: input.attendeeEmail,
  });

  return { subject, text, html, ics };
}
