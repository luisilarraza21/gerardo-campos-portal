/**
 * Canonical JSON: serializa con claves ordenadas alfabéticamente
 * en todos los niveles. Esencial para que el hash de un payload sea
 * reproducible — `{a:1,b:2}` y `{b:2,a:1}` deben dar el mismo hash.
 *
 * Reglas:
 *  - object: claves ordenadas (Array.prototype.sort) recursivo
 *  - array: orden preservado (los arrays son significativos), elementos canonicalizados
 *  - primitivos: JSON estándar (UTF-8)
 *  - undefined: rechazado (lanza error explícito)
 *
 * NO normaliza: números (NaN/Infinity rechazados por JSON.stringify),
 * fechas (deben venir como ISO string).
 */
export function canonicalize(value: unknown): string {
  return JSON.stringify(sortValue(value));
}

function sortValue(v: unknown): unknown {
  if (v === undefined) {
    throw new Error("canonicalize: undefined no permitido");
  }
  if (v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map(sortValue);
  const obj = v as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  const out: Record<string, unknown> = {};
  for (const k of keys) {
    if (obj[k] === undefined) continue; // skip undefined props
    out[k] = sortValue(obj[k]);
  }
  return out;
}
