/**
 * Endpoint público — descarga directa del certificado en PDF (un clic, sin
 * pasar por el diálogo de impresión del navegador).
 *
 * GET /api/certificate/<artist>/<work>/pdf
 *
 * Solo sirve el PDF si la obra está certificada Y la firma Ed25519 verifica
 * (mismo criterio que /passport/[artist]/[work]) — si no, 404.
 */
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import QRCode from "qrcode";
import { renderToBuffer } from "@react-pdf/renderer";
import { createAdminClient } from "@/lib/supabase/admin";
import { CertificatePayload, verifyPayload } from "@/lib/crypto/certificate";
import { buildCertificateFields } from "@/lib/public/certificate-fields";
import { CertificateDocument } from "@/lib/pdf/certificate-document";

const BRAND_DIR = path.join(process.cwd(), "public", "brand", "gerardo-campos");

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ artist: string; work: string }> },
) {
  const { artist: artistSlug, work: workSlug } = await params;
  const admin = createAdminClient();

  const { data: artist } = await admin
    .from("artists")
    .select("id, slug, name")
    .eq("slug", artistSlug)
    .maybeSingle();
  if (!artist) return NextResponse.json({ error: "Artista no encontrado" }, { status: 404 });

  const { data: work } = await admin
    .from("works")
    .select(
      "id, slug, title_es, year, technique, primary_image_url, is_certified, certificate_payload, certificate_signature, certified_at, registry_seq, collections(name_es)",
    )
    .eq("artist_id", artist.id)
    .eq("slug", workSlug)
    .maybeSingle();
  if (!work) return NextResponse.json({ error: "Obra no encontrada" }, { status: 404 });

  if (!work.is_certified || !work.certificate_payload || !work.certificate_signature) {
    return NextResponse.json({ error: "Obra no certificada" }, { status: 404 });
  }

  const payload = work.certificate_payload as CertificatePayload;
  const { valid } = await verifyPayload(payload, work.certificate_signature);
  if (!valid) {
    return NextResponse.json({ error: "Firma no verificada" }, { status: 404 });
  }

  const collection = Array.isArray(work.collections)
    ? work.collections[0]
    : (work.collections as { name_es: string } | null);

  const fields = buildCertificateFields({
    artistName: artist.name,
    workTitle: work.title_es,
    workYear: work.year,
    workTechnique: work.technique,
    isCertified: work.is_certified,
    certifiedAt: work.certified_at,
    registrySeq: work.registry_seq,
    collectionNameEs: collection?.name_es ?? null,
    payload,
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://gerardo-campos-estudio.vercel.app";
  const passportUrl = `${appUrl}/passport/${artist.slug}/${work.slug}`;
  const qrDataUrl = await QRCode.toDataURL(passportUrl, {
    margin: 1,
    width: 300,
    color: { dark: "#101820", light: "#FFFFFF" },
  });

  const buffer = await renderToBuffer(
    CertificateDocument({
      title: work.title_es,
      registryId: fields.registryId,
      collectionLabel: fields.collectionLabel,
      year: work.year,
      technique: work.technique,
      dimensionsLabel: fields.dimensionsLabel,
      editionLabel: fields.editionLabel,
      issuedDateLabel: fields.issuedDateLabel,
      place: fields.place,
      imageUrl: work.primary_image_url,
      qrDataUrl,
      legalText: fields.legalText,
      disclaimerText: fields.disclaimerText,
      // Rutas locales, no HTTP a nuestro propio dominio — evita la misma
      // condición de carrera de red que afectaba a las fuentes (ver
      // lib/pdf/certificate-document.tsx). Incluidas en el bundle vía
      // outputFileTracingIncludes en next.config.ts.
      ribbonUrl: path.join(BRAND_DIR, "certificado-cinta-teal.png"),
      signatureUrl: path.join(BRAND_DIR, "certificado-firma-oficial.png"),
      logoUrl: path.join(BRAND_DIR, "logo-isotype-color.png"),
    }),
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="certificado-${work.slug}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
