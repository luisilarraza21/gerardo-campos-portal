/**
 * Encriptación at-rest de claves privadas Ed25519 con AES-256-GCM.
 *
 * Formato del ciphertext (base64): iv(12) | tag(16) | ciphertext
 * Master key: env MASTER_ENCRYPTION_KEY, esperada en base64 de 32 bytes.
 *   Generar con: openssl rand -base64 32
 *
 * Solo server-side. Nunca exponer al cliente.
 */
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

const ALGO = "aes-256-gcm";
const KEY_LEN = 32;
const IV_LEN = 12;
const TAG_LEN = 16;

function getMasterKey(): Buffer {
  const raw = process.env.MASTER_ENCRYPTION_KEY;
  if (!raw) {
    throw new Error(
      "MASTER_ENCRYPTION_KEY no configurada. Generar con: openssl rand -base64 32",
    );
  }
  // Acepta base64 directo. Si parece "dev-only-..." (placeholder), derivar
  // un dev key estable para que en local funcione sin friction.
  let key: Buffer;
  if (raw.startsWith("dev-only")) {
    // En dev, hash de la string da una key estable de 32 bytes.
    // Esto es solo conveniencia local — en prod usar key real.
    key = createHash("sha256").update(raw).digest();
  } else {
    try {
      key = Buffer.from(raw, "base64");
    } catch {
      throw new Error("MASTER_ENCRYPTION_KEY debe ser base64");
    }
  }
  if (key.length !== KEY_LEN) {
    throw new Error(
      `MASTER_ENCRYPTION_KEY debe ser ${KEY_LEN} bytes; got ${key.length}`,
    );
  }
  return key;
}

export function encryptSecret(plaintext: Uint8Array): string {
  const key = getMasterKey();
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv(ALGO, key, iv);
  const enc = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString("base64");
}

export function decryptSecret(envelope: string): Uint8Array {
  const buf = Buffer.from(envelope, "base64");
  if (buf.length < IV_LEN + TAG_LEN + 1) {
    throw new Error("Envelope corrupto: muy corto");
  }
  const iv = buf.subarray(0, IV_LEN);
  const tag = buf.subarray(IV_LEN, IV_LEN + TAG_LEN);
  const ct = buf.subarray(IV_LEN + TAG_LEN);
  const key = getMasterKey();
  const decipher = createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  const dec = Buffer.concat([decipher.update(ct), decipher.final()]);
  return new Uint8Array(dec);
}
