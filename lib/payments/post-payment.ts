/**
 * Hooks post-pago — ejecutados cuando un order pasa a status='paid'.
 *
 * NO SE EJECUTAN en este sprint porque no hay pasarela real.
 * El esqueleto queda listo para que cuando se active la pasarela
 * (Fase futura), conectar el webhook → estos hooks.
 *
 * Hooks previstos:
 *   1. Marcar work.status='sold' + is_for_sale=false
 *   2. Llamar a certifyWork(work.id) si no estaba certificada
 *   3. Crear ownership_record firmado al comprador (Fase 5)
 *   4. Enviar email al comprador con link al certificado
 *   5. Marcar order.certificate_delivered=true
 */
import type { Order } from "./types";

export async function runPostPaymentHooks(order: Order): Promise<void> {
  // TODO(fase-futura): implementar los 5 pasos cuando se active pasarela real.
  // Por ahora documentamos qué pasaría:
  console.warn(
    `[post-payment] STUB — order ${order.id} marcada paid pero hooks no se ejecutan en este sprint.`,
  );
}
