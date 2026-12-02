/**
 * Endpoint público de verificación.
 *
 * GET /api/verify?artist=<slug>&work=<slug>&token=<X>
 *
 * - Carga obra + payload + signature
 * - Reverifica la firma Ed25519
 * - Logea un row en `verifications` con resultado
 * - Devuelve JSON {valid, payload, signature, certified_at}
 *
 * El parámetro `token` (NFC SUN o QR rotativo) se acepta y se LOGEA
 * pero la validación criptográfica del token llega en Fase 7 (hardware).
 * Por ahora si el token matchea el `tokens.uid` registrado, lo damos por OK.
 */
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CertificatePayload,
  verifyPayload,
} from "@/lib/crypto/certificate";
import { createHash } from "node:crypto";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const artistSlug = url.searchParams.get("artist");
  const workSlug = url.searchParams.get("work");
  const tokenValue = url.searchParams.get("token");

  if (!artistSlug || !workSlug) {
    return NextResponse.json(
      { error: "Faltan parámetros artist/work" },
      { status: 400 },
    );
  }

  const admin = createAdminClient();

  // Resolver artist + work
  const { data: artist } = await admin
    .from("artists")
    .select("id, slug")
    .eq("slug", artistSlug)
    .maybeSingle();
  if (!artist) {
    return NextResponse.json({ error: "Artist not found" }, { status: 404 });
  }

  const { data: work } = await admin
    .from("works")
    .select(
      "id, slug, is_certified, certificate_payload, certificate_signature, certified_at",
    )
    .eq("artist_id", artist.id)
    .eq("slug", workSlug)
    .maybeSingle();
  if (!work) {
    return NextResponse.json({ error: "Work not found" }, { status: 404 });
  }

  let valid = false;
  let payload: CertificatePayload | null = null;

  if (work.is_certified && work.certificate_payload && work.certificate_signature) {
    payload = work.certificate_payload as CertificatePayload;
    const result = await verifyPayload(payload, work.certificate_signature);
    valid = result.valid;
  }

  // Validación de token (Fase 4 stub; Fase 7 implementa SUN/QR rotativo)
  let tokenValid: boolean | null = null;
  if (tokenValue) {
    const { data: token } = await admin
      .from("tokens")
      .select("uid, is_active")
      .eq("work_id", work.id)
      .eq("uid", tokenValue)
      .maybeSingle();
    tokenValid = !!token?.is_active;
  }

  // Log verification (siempre, con IP hasheada para privacidad)
  const ipRaw =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = createHash("sha256").update(ipRaw).digest("hex").slice(0, 32);

  await admin.from("verifications").insert({
    work_id: work.id,
    token_id: null,
    is_valid: valid,
    token_value: tokenValue,
    ip_hash: ipHash,
    user_agent: request.headers.get("user-agent")?.slice(0, 500) ?? null,
  });

  return NextResponse.json({
    valid,
    token_valid: tokenValid,
    certified_at: work.certified_at,
    payload,
    signature: work.certificate_signature,
  });
}
