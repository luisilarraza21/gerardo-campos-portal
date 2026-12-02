/**
 * Provider "manual": no cobra; deja la orden como pending y
 * el artista coordina pago/envío con el comprador por fuera.
 * Esta es la única implementación activa en el sprint actual.
 */
import type { Order, PaymentProvider } from "./types";

export class ManualPaymentProvider implements PaymentProvider {
  readonly name = "manual" as const;

  async createCheckout(order: Order) {
    return {
      checkoutUrl: null,
      reference: `manual_${order.id}`,
    };
  }

  async verifyPayment(reference: string) {
    // En manual no hay verificación automática.
    return { paid: false, amount: 0, reference };
  }
}
