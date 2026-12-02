/**
 * Métodos de pago que muestra el checkout + instrucciones que ve el comprador
 * al confirmar. El pago es MANUAL (no hay pasarela): el comprador paga por el
 * método elegido y envía el comprobante; Gerardo confirma.
 *
 * IMPORTANTE: los datos reales (teléfono Pago Móvil, banco, email Zelle, ID
 * Binance) van en GERARDO_PAYMENT_DETAILS. Mientras estén vacíos, el checkout
 * NO muestra números falsos: dice que se enviarán por correo al confirmar.
 * Llená estos valores cuando los tengas (o pedímelos y los cargo).
 */
export type PayMethod =
  | "pago_movil"
  | "transferencia_zelle"
  | "binance"
  | "efectivo";

export const PAY_METHODS: {
  id: PayMethod;
  label: string;
  hint: string;
}[] = [
  { id: "pago_movil", label: "Pago Móvil (Bs)", hint: "Pago móvil venezolano" },
  { id: "transferencia_zelle", label: "Transferencia / Zelle", hint: "Transferencia nacional o Zelle (USD)" },
  { id: "binance", label: "Binance / USDT", hint: "Cripto-pago en USDT" },
  { id: "efectivo", label: "Efectivo / coordinar", hint: "Efectivo en el estudio o a coordinar" },
];

export function payMethodLabel(id: string | null | undefined): string {
  return PAY_METHODS.find((m) => m.id === id)?.label ?? "Pago a coordinar";
}

/**
 * Datos de pago de Gerardo. Dejá las líneas que apliquen; las vacías hacen que
 * el checkout muestre "te enviaremos los datos por correo".
 */
export const GERARDO_PAYMENT_DETAILS: Record<PayMethod, string[]> = {
  pago_movil: [
    // "Banco: …",
    // "Teléfono: …",
    // "Cédula/RIF: …",
  ],
  transferencia_zelle: [
    // "Zelle: correo@dominio.com (Titular: …)",
    // "Banco / cuenta: …",
  ],
  binance: [
    // "Binance Pay ID: …",
    // "Correo Binance: …",
  ],
  efectivo: [
    "Coordinamos entrega y pago en efectivo directamente contigo.",
  ],
};

/** Devuelve las líneas de instrucción para un método (o null si hay que coordinar por correo). */
export function paymentInstructions(method: PayMethod | null): string[] | null {
  if (!method) return null;
  const lines = GERARDO_PAYMENT_DETAILS[method]?.filter(Boolean) ?? [];
  return lines.length > 0 ? lines : null;
}
