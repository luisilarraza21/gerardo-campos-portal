/**
 * Email de notificación de transferencia de propiedad.
 * HTML simple, dark-on-light, sin librería de templating.
 */

export function buildTransferEmail(input: {
  ownerName: string;
  artistName: string;
  workTitle: string;
  workYear: number;
  passportUrl: string;
  artistEmail: string;
}): { subject: string; html: string; text: string } {
  const subject = `${input.artistName} · "${input.workTitle}" — Tu certificado digital`;
  const text = [
    `Hola ${input.ownerName},`,
    ``,
    `${input.artistName} confirma la transferencia de propiedad de la obra`,
    `"${input.workTitle}" (${input.workYear}).`,
    ``,
    `Puedes ver el certificado digital de autenticidad en:`,
    input.passportUrl,
    ``,
    `Guarda este link — es la prueba criptográfica de tu propiedad.`,
    ``,
    `Por cualquier consulta, escribe a ${input.artistEmail}.`,
    ``,
    `— Gerardo Campos Estudio`,
  ].join("\n");

  const html = `<!doctype html>
<html><body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;background:#fafaf9;margin:0;padding:24px;color:#1c1917">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e7e5e4;border-radius:12px;padding:32px">
    <p style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#78716c;margin:0 0 24px">
      Gerardo Campos Estudio
    </p>
    <h1 style="font-size:22px;font-weight:600;margin:0 0 16px;color:#1c1917">
      Hola ${escapeHtml(input.ownerName)},
    </h1>
    <p style="line-height:1.6;color:#44403c">
      <strong>${escapeHtml(input.artistName)}</strong> confirma la transferencia
      de propiedad de la obra
      <em>"${escapeHtml(input.workTitle)}"</em> (${input.workYear}).
    </p>
    <p style="line-height:1.6;color:#44403c">
      Puedes ver el certificado digital de autenticidad aquí. Guarda este link —
      es la prueba criptográfica de tu propiedad.
    </p>
    <p style="text-align:center;margin:32px 0">
      <a href="${input.passportUrl}"
         style="display:inline-block;background:#1c1917;color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:500">
        Ver certificado
      </a>
    </p>
    <p style="font-size:12px;line-height:1.6;color:#78716c;margin-top:32px;border-top:1px solid #e7e5e4;padding-top:16px">
      Por cualquier consulta, escribe a
      <a href="mailto:${input.artistEmail}" style="color:#1c1917">${escapeHtml(input.artistEmail)}</a>.
    </p>
  </div>
</body></html>`;

  return { subject, html, text };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
