/**
 * Wrapper de Resend. Si no hay RESEND_API_KEY, vuelve no-op + log.
 * En dev local el equivalente es ver el "envío" en consola.
 *
 * NUNCA usar desde el cliente — Resend.send espone la API key.
 */
import { Resend } from "resend";

export type EmailAttachment = {
  filename: string;
  /** UTF-8 string or base64 */
  content: string;
  contentType?: string;
};

export type EmailMessage = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
};

const FROM_DEFAULT = "Gerardo Campos Estudio <no-reply@innova.local>";

export async function sendEmail(
  msg: EmailMessage,
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(
      "[email] RESEND_API_KEY no configurada — email NO enviado. Destinatario:",
      msg.to,
      "Asunto:",
      msg.subject,
    );
    return { ok: false, error: "RESEND_API_KEY no configurada" };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: FROM_DEFAULT,
      to: msg.to,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      replyTo: msg.replyTo,
      attachments: msg.attachments,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, id: data?.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Error" };
  }
}
