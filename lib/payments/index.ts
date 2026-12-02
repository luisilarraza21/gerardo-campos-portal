/**
 * Selector del provider activo. Hoy solo manual.
 *
 * Cuando se contrate la fase futura con pasarela real, agregar:
 *   import { StripeProvider } from "./stripe";
 *   import { BinancePayProvider } from "./binance";
 * Y cambiar la condición acá.
 */
import { ManualPaymentProvider } from "./manual";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  // TODO(fase-futura): leer process.env.PAYMENT_PROVIDER y devolver el correcto
  return new ManualPaymentProvider();
}

export type { PaymentProvider, Order, CheckoutSession } from "./types";
