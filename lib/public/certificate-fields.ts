/**
 * Cálculo de los campos visibles del certificado (ID de registro, colección,
 * dimensiones, edición, fecha, textos legales) — compartido entre la vista
 * en pantalla (/passport/[artist]/[work]) y la exportación a PDF
 * (/api/certificate/[artist]/[work]/pdf) para que nunca queden desincronizados.
 */
import type { CertificatePayload } from "@/lib/crypto/certificate";

export type CertificateFieldsInput = {
  artistName: string;
  workTitle: string;
  workYear: number;
  workTechnique: string | null;
  isCertified: boolean;
  certifiedAt: string | null;
  registrySeq: number | null;
  collectionNameEs: string | null;
  payload: CertificatePayload | null;
};

export function buildCertificateFields({
  artistName,
  workYear,
  isCertified,
  certifiedAt,
  registrySeq,
  collectionNameEs,
  payload,
}: CertificateFieldsInput) {
  const editionTotal = payload?.work.edition_total ?? 1;
  const editionNumber = payload?.work.edition_number ?? 1;
  const isUniquePiece = editionTotal <= 1;

  const registryId =
    isCertified && registrySeq && certifiedAt
      ? `GCE-${new Date(certifiedAt).getFullYear()}-${String(registrySeq).padStart(3, "0")}`
      : null;

  const collectionLabel = `${collectionNameEs ?? "Universo Contemporáneo"} / ${
    isUniquePiece ? "Pieza Única" : "Edición Seriada"
  }`;

  const dims = payload
    ? [payload.work.height_cm, payload.work.width_cm, payload.work.depth_cm]
        .filter(Boolean)
        .map((v) => `${v}cm`)
        .join(" x ")
    : "";
  const dimensionsLabel = dims || null;

  const editionLabel = isUniquePiece
    ? "Obra única (1/1)"
    : `Edición seriada (${String(editionNumber).padStart(2, "0")}/${editionTotal})`;

  const issuedDateLabel = certifiedAt
    ? new Date(certifiedAt).toLocaleDateString("es", { dateStyle: "long" })
    : null;

  const legalText = `Por medio del presente documento, se certifica y garantiza que la obra descrita a continuación es una pieza original y auténtica; concebida, diseñada y ejecutada en su totalidad por el artista ${artistName}. Esta pieza cuenta con el aval y la firma oficial del artista, formando parte integral de su registro oficial de obras.`;
  const disclaimerText = `Todos los derechos de autor, propiedad intelectual y explotación comercial sobre esta obra permanecen bajo la titularidad exclusiva de ${artistName}. Queda estrictamente prohibida su reproducción, copia, alteración o distribución en cualquier medio sin la autorización previa y por escrito del estudio.`;

  return {
    registryId,
    collectionLabel,
    year: workYear,
    dimensionsLabel,
    editionLabel,
    issuedDateLabel,
    place: "Caracas, Venezuela",
    legalText,
    disclaimerText,
  };
}
