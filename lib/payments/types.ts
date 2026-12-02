/**
 * Tipos comunes del subsistema de pagos.
 * El adapter pattern permite swap de provider sin tocar el flujo de checkout.
 */
import type { Database } from "@/lib/supabase/database.types";

export type Order = Database["public"]["Tables"]["orders"]["Row"];

export type CheckoutSession = {
  /** URL a la que redirigir el browser para completar el pago, o null si el flujo es manual */
  checkoutUrl: string | null;
  /** Referencia provider-side (id de session de Stripe, txn id de Binance, etc.) */
  reference: string;
};

export type PaymentVerification = {
  paid: boolean;
  amount: number;
  reference: string;
};

export interface PaymentProvider {
  readonly name: "manual" | "stripe" | "binance";
  createCheckout(order: Order): Promise<CheckoutSession>;
  verifyPayment(reference: string): Promise<PaymentVerification>;
}
