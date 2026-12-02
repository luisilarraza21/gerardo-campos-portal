/**
 * Emails de reserva de evento.
 *
 * Diseño clave (RFC 5546):
 *   El .ics adjunto va con METHOD:REQUEST + ORGANIZER + ATTENDEE.
 *   Eso hace que Gmail/Outlook/Apple Mail lo procesen como INVITACIÓN
 *   y lo agreguen automáticamente al calendar del destinatario, sin
 *   necesidad de OAuth, Cloud Console ni APIs.
 */

function pad(n: number): string {
  return String(n).padStart(2, "0");
}
function toIcsDate(d: Date): string {
  return (
    d.getUTCFullYear().toString() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    "T" +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    "Z"
  );
}
function icsEscape(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Genera un ICS tipo invitación. Si Gmail recibe un email con este
 * attachment, lo agrega automáticamente al calendar del destinatario.
 */
export function buildIcsInvitation(input: {
  uid: string;
  summary: string;
  description?: string;
  startsAt: Date;
  endsAt: Date;
  location?: string;
  organizerName: string;
  organizerEmail: string;
  attendeeName?: string;
  attendeeEmail?: string;
}): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gerardo Campos Estudio//GCE-ID-001//ES",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${input.uid}`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(input.startsAt)}`,
    `DTEND:${toIcsDate(input.endsAt)}`,
    `SUMMARY:${icsEscape(input.summary)}`,
    `ORGANIZER;CN=${icsEscape(input.organizerName)}:mailto:${input.organizerEmail}`,
  ];
  if (input.attendeeEmail) {
    lines.push(
      `ATTENDEE;CN=${icsEscape(input.attendeeName ?? "")};RSVP=TRUE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION:mailto:${input.attendeeEmail}`,
    );
  }
  if (input.location) {
    lines.push(`LOCATION:${icsEscape(input.location)}`);
  }
  if (input.description) {
    lines.push(`DESCRIPTION:${icsEscape(input.description)}`);
  }
  lines.push("STATUS:CONFIRMED", "SEQUENCE:0", "END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n");
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ─────────────────────────────────────────────────────────────────────
// Email al CLIENTE que reservó (confirmación + invitación a su calendar)
// ─────────────────────────────────────────────────────────────────────
export function buildReservationEmail(input: {
  name: string;
  email: string; // del cliente — necesario para el ATTENDEE del ICS
  eventTitle: string;
  startsAt: Date;
  endsAt?: Date | null;
  venue: string | null;
  city: string | null;
  reservationCode: string;
  attendees: number;
  requiresPayment: boolean;
  priceTotal: number;
  artistName: string;
  artistEmail: string;
}): { subject: string; html: string; text: string; ics: string } {
  const subject = `Invitación · ${input.eventTitle} — ${input.artistName}`;
  const dateStr = input.startsAt.toLocaleString("es", {
    dateStyle: "long",
    timeStyle: "short",
  });

  const lines = [
    `Hola ${input.name},`,
    ``,
    `Tu reserva para "${input.eventTitle}" está confirmada.`,
    ``,
    `Cuándo: ${dateStr}`,
    input.venue ? `Dónde: ${input.venue}${input.city ? ", " + input.city : ""}` : null,
    `Asistentes: ${input.attendees}`,
    `Código: ${input.reservationCode}`,
    input.requiresPayment
      ? `Costo total: USD ${input.priceTotal.toFixed(2)} — el artista te contactará para coordinar pago.`
      : null,
    ``,
    `Te adjuntamos una invitación de calendario. Si usas Gmail, debería`,
    `aparecer automáticamente en tu Google Calendar.`,
    ``,
    `Cualquier consulta: ${input.artistEmail}`,
  ].filter(Boolean);
  const text = lines.join("\n");

  const html = `<!doctype html>
<html><body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;background:#fafaf9;margin:0;padding:24px;color:#1c1917">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e7e5e4;border-radius:12px;padding:32px">
    <p style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#78716c;margin:0 0 24px">
      Gerardo Campos Estudio
    </p>
    <h1 style="font-size:22px;font-weight:600;margin:0 0 16px">Hola ${escapeHtml(input.name)},</h1>
    <p style="line-height:1.6;color:#44403c">
      Tu reserva para <strong>"${escapeHtml(input.eventTitle)}"</strong>
      con ${escapeHtml(input.artistName)} está <strong style="color:#059669">confirmada</strong>.
    </p>
    <div style="background:#fafaf9;border-radius:8px;padding:16px;margin:20px 0;font-size:14px;line-height:1.8">
      <div><strong>Cuándo:</strong> ${escapeHtml(dateStr)}</div>
      ${input.venue ? `<div><strong>Dónde:</strong> ${escapeHtml(input.venue + (input.city ? ", " + input.city : ""))}</div>` : ""}
      <div><strong>Asistentes:</strong> ${input.attendees}</div>
      <div><strong>Código:</strong> <code style="background:#fff;padding:2px 6px;border-radius:4px;font-family:monospace">${escapeHtml(input.reservationCode)}</code></div>
      ${input.requiresPayment ? `<div style="margin-top:8px;color:#92400e"><strong>Costo total:</strong> USD ${input.priceTotal.toFixed(2)} — el artista te contactará para coordinar pago.</div>` : ""}
    </div>
    <p style="font-size:12px;color:#78716c;line-height:1.6">
      Adjuntamos una invitación de calendario. En Gmail aparece automáticamente
      en tu Google Calendar. Por cualquier consulta escribe a
      <a href="mailto:${escapeHtml(input.artistEmail)}" style="color:#1c1917">${escapeHtml(input.artistEmail)}</a>.
    </p>
  </div>
</body></html>`;

  const ics = buildIcsInvitation({
    uid: `${input.reservationCode}@innova-art-passport`,
    summary: input.eventTitle,
    description: `Reserva ${input.reservationCode} para ${input.attendees} asistente(s). Contacto: ${input.artistEmail}`,
    startsAt: input.startsAt,
    endsAt:
      input.endsAt ?? new Date(input.startsAt.getTime() + 2 * 60 * 60 * 1000),
    location: input.venue
      ? `${input.venue}${input.city ? ", " + input.city : ""}`
      : "",
    organizerName: input.artistName,
    organizerEmail: input.artistEmail,
    attendeeName: input.name,
    attendeeEmail: input.email,
  });

  return { subject, html, text, ics };
}

// ─────────────────────────────────────────────────────────────────────
// Email al ARTISTA (para que el evento + reserva caiga en su Gmail Calendar)
// ─────────────────────────────────────────────────────────────────────
export function buildArtistReservationNotice(input: {
  artistName: string;
  artistEmail: string;
  eventTitle: string;
  startsAt: Date;
  endsAt?: Date | null;
  venue: string | null;
  city: string | null;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string | null;
  attendees: number;
  reservationCode: string;
  message: string | null;
  priceTotal: number;
  requiresPayment: boolean;
}): { subject: string; html: string; text: string; ics: string } {
  const subject = `Reserva · ${input.attendeeName} — ${input.eventTitle}`;
  const dateStr = input.startsAt.toLocaleString("es", {
    dateStyle: "long",
    timeStyle: "short",
  });

  const text = [
    `Hola ${input.artistName},`,
    ``,
    `Entró una reserva nueva para "${input.eventTitle}".`,
    ``,
    `Cuándo: ${dateStr}`,
    input.venue ? `Dónde: ${input.venue}${input.city ? ", " + input.city : ""}` : null,
    ``,
    `Coleccionista:`,
    `  Nombre: ${input.attendeeName}`,
    `  Email: ${input.attendeeEmail}`,
    input.attendeePhone ? `  Teléfono: ${input.attendeePhone}` : null,
    `  Asistentes: ${input.attendees}`,
    `  Código: ${input.reservationCode}`,
    input.requiresPayment
      ? `  Cobrar: USD ${input.priceTotal.toFixed(2)}`
      : `  Gratis`,
    input.message ? `\nMensaje: ${input.message}` : null,
    ``,
    `Adjuntamos una invitación de calendario. Si recibes este email en Gmail,`,
    `se agrega automáticamente a tu Google Calendar.`,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `<!doctype html>
<html><body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;background:#fafaf9;margin:0;padding:24px;color:#1c1917">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e7e5e4;border-radius:12px;padding:32px">
    <p style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#78716c;margin:0 0 24px">
      Nueva reserva · Gerardo Campos Estudio
    </p>
    <h1 style="font-size:22px;font-weight:600;margin:0 0 8px">${escapeHtml(input.attendeeName)}</h1>
    <p style="color:#44403c;margin:0 0 20px">Reservó <strong>${input.attendees}</strong> ${input.attendees === 1 ? "lugar" : "lugares"} para <strong>"${escapeHtml(input.eventTitle)}"</strong>.</p>
    <div style="background:#fafaf9;border-radius:8px;padding:16px;margin:0 0 20px;font-size:14px;line-height:1.8">
      <div><strong>Cuándo:</strong> ${escapeHtml(dateStr)}</div>
      ${input.venue ? `<div><strong>Dónde:</strong> ${escapeHtml(input.venue + (input.city ? ", " + input.city : ""))}</div>` : ""}
      <div><strong>Email:</strong> <a href="mailto:${escapeHtml(input.attendeeEmail)}" style="color:#1c1917">${escapeHtml(input.attendeeEmail)}</a></div>
      ${input.attendeePhone ? `<div><strong>Teléfono:</strong> ${escapeHtml(input.attendeePhone)}</div>` : ""}
      <div><strong>Código:</strong> <code style="background:#fff;padding:2px 6px;border-radius:4px;font-family:monospace">${escapeHtml(input.reservationCode)}</code></div>
      ${input.requiresPayment ? `<div style="margin-top:8px;color:#92400e"><strong>Cobrar:</strong> USD ${input.priceTotal.toFixed(2)}</div>` : ""}
    </div>
    ${input.message ? `<div style="border-left:3px solid #e7e5e4;padding:12px;margin:0 0 20px;color:#44403c"><div style="font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:#78716c;margin-bottom:4px">Mensaje</div>${escapeHtml(input.message).replace(/\n/g, "<br>")}</div>` : ""}
    <p style="font-size:12px;color:#78716c;line-height:1.6">
      Si recibes este email en Gmail, la reserva queda automáticamente en tu
      Google Calendar como evento. Para responder al coleccionista, contesta
      este mismo email.
    </p>
  </div>
</body></html>`;

  // Mismo UID que el email al cliente → Gmail entiende que es el mismo evento
  // y consolida en una sola entrada de calendar.
  const ics = buildIcsInvitation({
    uid: `${input.reservationCode}@innova-art-passport`,
    summary: `${input.eventTitle} — ${input.attendeeName} (${input.attendees})`,
    description: [
      `Reserva ${input.reservationCode}`,
      `Coleccionista: ${input.attendeeName} <${input.attendeeEmail}>`,
      input.attendeePhone ? `Teléfono: ${input.attendeePhone}` : null,
      `Asistentes: ${input.attendees}`,
      input.requiresPayment ? `Cobrar: USD ${input.priceTotal.toFixed(2)}` : "Gratis",
      input.message ? `Mensaje: ${input.message}` : null,
    ]
      .filter(Boolean)
      .join("\n"),
    startsAt: input.startsAt,
    endsAt:
      input.endsAt ?? new Date(input.startsAt.getTime() + 2 * 60 * 60 * 1000),
    location: input.venue
      ? `${input.venue}${input.city ? ", " + input.city : ""}`
      : "",
    organizerName: input.artistName,
    organizerEmail: input.artistEmail,
    attendeeName: input.attendeeName,
    attendeeEmail: input.attendeeEmail,
  });

  return { subject, html, text, ics };
}

// ─────────────────────────────────────────────────────────────────────
// Email post-evento (sin cambios respecto a antes)
// ─────────────────────────────────────────────────────────────────────
export function buildPostEventEmail(input: {
  name: string;
  eventTitle: string;
  artistName: string;
  artistEmail: string;
  customSubject?: string | null;
  customBody?: string | null;
  couponCode?: string | null;
  couponDiscount?: string | null;
}): { subject: string; html: string; text: string } {
  const subject =
    input.customSubject ||
    `${input.artistName} · Gracias por venir a "${input.eventTitle}"`;
  const body =
    input.customBody ||
    `Gracias por haber participado en "${input.eventTitle}". Espero que te haya gustado tanto como a mí compartirlo.`;
  const couponBlock = input.couponCode
    ? `\n\nComo agradecimiento, te dejo este código de descuento: ${input.couponCode}${input.couponDiscount ? " (" + input.couponDiscount + ")" : ""}.\nÚsalo en mi tienda online.`
    : "";

  const text = `Hola ${input.name},\n\n${body}${couponBlock}\n\n— ${input.artistName}\n${input.artistEmail}`;

  const html = `<!doctype html>
<html><body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;background:#fafaf9;margin:0;padding:24px;color:#1c1917">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e7e5e4;border-radius:12px;padding:32px">
    <p style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#78716c;margin:0 0 24px">
      ${escapeHtml(input.artistName)}
    </p>
    <h1 style="font-size:22px;font-weight:600;margin:0 0 16px">Hola ${escapeHtml(input.name)},</h1>
    <p style="line-height:1.6;color:#44403c;white-space:pre-line">${escapeHtml(body)}</p>
    ${
      input.couponCode
        ? `<div style="background:#fef3c7;border:1px solid #fbbf24;border-radius:8px;padding:16px;margin:20px 0;text-align:center">
            <div style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#92400e">Descuento exclusivo</div>
            <div style="font-family:monospace;font-size:24px;font-weight:600;color:#92400e;margin-top:8px">${escapeHtml(input.couponCode)}</div>
            ${input.couponDiscount ? `<div style="font-size:13px;color:#92400e;margin-top:4px">${escapeHtml(input.couponDiscount)}</div>` : ""}
          </div>`
        : ""
    }
    <p style="font-size:12px;color:#78716c">— ${escapeHtml(input.artistName)}</p>
  </div>
</body></html>`;

  return { subject, html, text };
}
