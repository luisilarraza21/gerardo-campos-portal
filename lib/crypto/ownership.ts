/**
 * Firma Ed25519 del registro de transferencia de propiedad.
 *
 * Payload v1.0 inmutable. Si cambia, incrementar version y mantener
 * backward compat en verifyOwnershipSignature.
 */
import { createHash } from "node:crypto";
import { canonicalize } from "./canonical";
import {
  bytesToHex,
  hexToBytes,
  signWithArtist,
  verifyArtistSignature,
} from "./keys";

export const OWNERSHIP_VERSION = "1.0";

export type OwnershipPayload = {
  version: string;
  signed_at: string;
  work_id: string;
  owner_id: string;
  owner_name: string;
  acquired_at: string;
  acquired_from: string | null;
  acquired_via: string | null;
};

export function buildOwnershipPayload(input: {
  workId: string;
  ownerId: string;
  ownerName: string;
  acquiredAt: Date;
  acquiredFrom: string | null;
  acquiredVia: string | null;
}): OwnershipPayload {
  return {
    version: OWNERSHIP_VERSION,
    signed_at: new Date().toISOString(),
    work_id: input.workId,
    owner_id: input.ownerId,
    owner_name: input.ownerName,
    acquired_at: input.acquiredAt.toISOString(),
    acquired_from: input.acquiredFrom,
    acquired_via: input.acquiredVia,
  };
}

export async function signOwnership(
  payload: OwnershipPayload,
  privateKeyEncrypted: string,
): Promise<{ hash: string; signatureHex: string; serialized: string }> {
  const canonical = canonicalize(payload);
  const hash = createHash("sha256").update(canonical).digest("hex");
  const sig = await signWithArtist(hexToBytes(hash), privateKeyEncrypted);
  return {
    hash,
    signatureHex: bytesToHex(sig),
    serialized: canonical,
  };
}

export async function verifyOwnership(
  payload: OwnershipPayload,
  signatureHex: string,
  publicKeyHex: string,
): Promise<boolean> {
  const canonical = canonicalize(payload);
  const hash = createHash("sha256").update(canonical).digest("hex");
  return verifyArtistSignature(
    hexToBytes(signatureHex),
    hexToBytes(hash),
    publicKeyHex,
  );
}
