/**
 * Genera un código de reserva único corto.
 * Formato: <ARTIST_INITIALS>-<4 chars base32 sin confundibles>
 * Ejemplo: GC-A4B7
 */
import { randomBytes } from "node:crypto";

// Sin 0/O/1/I/L para evitar confusión visual al dictar
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function generateReservationCode(artistName: string): string {
  const initials = artistName
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "AR";

  const bytes = randomBytes(4);
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += ALPHABET[bytes[i]! % ALPHABET.length];
  }
  return `${initials}-${suffix}`;
}
