/**
 * Construcción, firma y verificación del certificado digital de una obra.
 *
 * Payload v1.0 (estructura estable — cualquier cambio rompe firmas previas;
 * en ese caso, incrementar `version` y mantener backward compatibility en verify).
 */
import { createHash } from "node:crypto";
import { canonicalize } from "./canonical";
import {
  bytesToHex,
  hexToBytes,
  signWithArtist,
  verifyArtistSignature,
} from "./keys";

export const CERTIFICATE_VERSION = "1.0";

export type CertificatePayload = {
  version: string;
  certified_at: string; // ISO 8601 UTC
  artist: {
    slug: string;
    name: string;
    public_key: string; // hex Ed25519
  };
  work: {
    id: string;
    slug: string;
    title_es: string;
    title_en: string | null;
    year: number;
    technique: string | null;
    width_cm: number | null;
    height_cm: number | null;
    depth_cm: number | null;
    edition_number: number;
    edition_total: number;
  };
  image_sha256: string; // hash de los bytes de la imagen primaria
};

export function buildPayload(input: {
  artist: { slug: string; name: string; publicKeyHex: string };
  work: {
    id: string;
    slug: string;
    title_es: string;
    title_en: string | null;
    year: number;
    technique: string | null;
    width_cm: number | null;
    height_cm: number | null;
    depth_cm: number | null;
    edition_number: number;
    edition_total: number;
  };
  imageSha256: string;
  certifiedAt?: Date;
}): CertificatePayload {
  return {
    version: CERTIFICATE_VERSION,
    certified_at: (input.certifiedAt ?? new Date()).toISOString(),
    artist: {
      slug: input.artist.slug,
      name: input.artist.name,
      public_key: input.artist.publicKeyHex,
    },
    work: input.work,
    image_sha256: input.imageSha256,
  };
}

export function hashPayload(payload: CertificatePayload): string {
  const canonical = canonicalize(payload);
  return createHash("sha256").update(canonical).digest("hex");
}

export async function signPayload(
  payload: CertificatePayload,
  privateKeyEncrypted: string,
): Promise<{ hash: string; signatureHex: string }> {
  const hash = hashPayload(payload);
  const signature = await signWithArtist(hexToBytes(hash), privateKeyEncrypted);
  return { hash, signatureHex: bytesToHex(signature) };
}

export async function verifyPayload(
  payload: CertificatePayload,
  signatureHex: string,
): Promise<{ valid: boolean; hash: string }> {
  const hash = hashPayload(payload);
  const ok = await verifyArtistSignature(
    hexToBytes(signatureHex),
    hexToBytes(hash),
    payload.artist.public_key,
  );
  return { valid: ok, hash };
}

/**
 * SHA-256 hex de los bytes de una imagen. Se invoca server-side con un
 * fetch de la URL de la imagen (Supabase Storage o similar).
 */
export async function hashImageFromUrl(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`No se pudo descargar la imagen para hash: ${res.status}`);
  }
  const buf = new Uint8Array(await res.arrayBuffer());
  return createHash("sha256").update(buf).digest("hex");
}
