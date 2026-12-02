/**
 * Textos de presentación de las experiencias que NO salen de columnas numéricas
 * (duration_minutes / max_capacity_per_slot siguen mandando en el calendario).
 * Se indexan por slug. Si una experiencia no está aquí, la web usa los valores
 * crudos de la base ("120 min", cupos = número).
 *
 * Origen: correcciones de Gerardo del 16/11/2026 (sección "Agenda con el estudio").
 */
type L = { es: string; en: string };

export type ExperienceDisplay = {
  /** Etiqueta superior de la tarjeta (esquina de la imagen). */
  label: L;
  /** Badge sobre la imagen. */
  badge: L;
  /** Valor de "Duración". */
  duration: L;
  /** Rótulo y valor del segundo dato clave (por defecto "Cupos"). */
  secondKey: L;
  secondValue: L;
};

export const EXPERIENCE_DISPLAY: Record<string, ExperienceDisplay> = {
  "live-art-show": {
    label: { es: "Eventos", en: "Events" },
    badge: { es: "A medida", en: "Bespoke" },
    duration: { es: "A convenir", en: "To be agreed" },
    secondKey: { es: "Formato", en: "Format" },
    secondValue: { es: "Privado / Corporativo", en: "Private / Corporate" },
  },
  "pintar-con-el-artista": {
    label: { es: "Estudio", en: "Studio" },
    badge: { es: "120 min", en: "120 min" },
    duration: { es: "60 - 120 min", en: "60 - 120 min" },
    secondKey: { es: "Cupos", en: "Spots" },
    secondValue: { es: "1 persona", en: "1 person" },
  },
  "taller-tecnica-contemporanea": {
    label: { es: "Estudio", en: "Studio" },
    badge: { es: "240 min", en: "240 min" },
    duration: { es: "240 min", en: "240 min" },
    secondKey: { es: "Cupos", en: "Spots" },
    secondValue: { es: "06 personas", en: "06 people" },
  },
};
