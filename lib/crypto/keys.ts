/**
 * Generación y manejo de par de claves Ed25519 por artista.
 * Usa @noble/ed25519 (sin dependencias nativas, edge-compatible).
 *
 * Convenciones:
 *  - Public key: hex (lowercase, 64 chars = 32 bytes)
 *  - Private key: 32 bytes; persistida encriptada con AES-256-GCM
 *    via lib/crypto/encryption.ts
 */
import * as ed from "@noble/ed25519";
import { sha512 } from "@noble/hashes/sha2.js";
import { encryptSecret, decryptSecret } from "./encryption";

// @noble/ed25519 v3 necesita un hash sha512 para signing.
// Lo conectamos via @noble/hashes para compatibilidad universal.
function concatBytes(...arrs: Uint8Array[]): Uint8Array {
  const total = arrs.reduce((sum, a) => sum + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrs) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}
ed.hashes.sha512 = (...messages: Uint8Array[]) =>
  sha512.create().update(concatBytes(...messages)).digest();

export const PLACEHOLDER_PUBLIC = "DEV_PLACEHOLDER_PUBLIC_KEY_REPLACE_VIA_ADMIN_SETTINGS";
export const PLACEHOLDER_PRIVATE = "DEV_PLACEHOLDER_PRIVATE_KEY_ENCRYPTED_REPLACE_VIA_ADMIN_SETTINGS";

export function isPlaceholderKey(value: string | null | undefined): boolean {
  return !value || value === PLACEHOLDER_PUBLIC || value === PLACEHOLDER_PRIVATE;
}

export function bytesToHex(b: Uint8Array): string {
  return Buffer.from(b).toString("hex");
}

export function hexToBytes(h: string): Uint8Array {
  return new Uint8Array(Buffer.from(h, "hex"));
}

/**
 * Genera un par Ed25519. Devuelve la public como hex, y la private
 * ya encriptada como envelope base64 (lista para persistir en DB).
 */
export async function generateArtistKeypair(): Promise<{
  publicKeyHex: string;
  privateKeyEncrypted: string;
}> {
  const secret = ed.utils.randomSecretKey();
  const publicKey = await ed.getPublicKeyAsync(secret);
  return {
    publicKeyHex: bytesToHex(publicKey),
    privateKeyEncrypted: encryptSecret(secret),
  };
}

/**
 * Firma un mensaje arbitrario (típicamente el hash del payload).
 * Recibe la private key encriptada (envelope base64); la desencripta
 * justo antes de firmar y NO la retorna.
 */
export async function signWithArtist(
  message: Uint8Array,
  privateKeyEncrypted: string,
): Promise<Uint8Array> {
  const secret = decryptSecret(privateKeyEncrypted);
  return ed.signAsync(message, secret);
}

/**
 * Verifica una firma contra una public key (hex).
 */
export async function verifyArtistSignature(
  signature: Uint8Array,
  message: Uint8Array,
  publicKeyHex: string,
): Promise<boolean> {
  try {
    return await ed.verifyAsync(signature, message, hexToBytes(publicKeyHex));
  } catch {
    return false;
  }
}
