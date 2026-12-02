/**
 * Configuración del Círculo de Aliados Comerciales.
 *
 * Los teléfonos de contacto son públicos para los aliados por diseño (la
 * reserva de una obra se hace por ahí). Formato internacional sin "+" ni
 * espacios, ej. "584121234567". Mientras un teléfono esté vacío, la página
 * muestra el nombre sin botón de WhatsApp.
 */
export const ALLY_CONTACTS: ReadonlyArray<{
  name: string;
  role: string;
  phone: string;
}> = [
  { name: "Gerardo Campos", role: "Artista", phone: "584241377776" },
  { name: "Rafael Prato", role: "Gestión comercial", phone: "584126357367" },
];

export const DEFAULT_COMMISSION_PCT = 15;

export const CATALOG_PDF_URL =
  "/brand/gerardo-campos/catalogo-gerardo-campos-estudio.pdf";

export const PACKAGE_ITEMS = [
  { value: "catalogo_fisico", label: "Catálogo físico impreso" },
  { value: "stickers", label: "Stickers oficiales" },
  { value: "merch", label: "Merchandising exclusivo" },
] as const;

export type PackageItemValue = (typeof PACKAGE_ITEMS)[number]["value"];

/** Máximo de solicitudes de paquete por aliado en 24 h (anti-spam). */
export const MAX_PACKAGE_REQUESTS_PER_DAY = 3;
