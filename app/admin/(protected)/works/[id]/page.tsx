import { notFound } from "next/navigation";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPlaceholderKey } from "@/lib/crypto/keys";
import { WorkForm } from "../work-form";
import {
  updateWork,
  deleteWork,
  certifyWork,
  revokeCertification,
  togglePublished,
  toggleForSale,
} from "../actions";
import { DeleteWorkButton } from "./delete-button";
import { CertifyButton } from "./certify-button";
import { CopyPassportLinkButton } from "./copy-link-button";
import { QuickToggles } from "./quick-toggles";

export const metadata = { title: "Editar obra · Admin" };

export default async function EditWorkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { db, artist } = await requireArtist();

  const [{ data: work }, { data: collections }] = await Promise.all([
    db
      .from("works")
      .select("*")
      .eq("id", id)
      .eq("artist_id", artist.id)
      .maybeSingle(),
    db
      .from("collections")
      .select("id, name_es")
      .eq("artist_id", artist.id)
      .order("display_order", { ascending: true }),
  ]);

  if (!work) notFound();

  // Estado de claves del artista para mostrar/bloquear botón certificar
  const admin = createAdminClient();
  const { data: keys } = await admin
    .from("artists")
    .select("public_key")
    .eq("id", artist.id)
    .maybeSingle();
  const hasKeys = keys && !isPlaceholderKey(keys.public_key);
  const blockedReason = !hasKeys
    ? "Antes de certificar, genera tu par de claves en Ajustes."
    : !work.primary_image_url
      ? "La obra necesita una imagen principal antes de certificarse."
      : null;

  const updateThis = updateWork.bind(null, work.id);
  const deleteThis = deleteWork.bind(null, work.id);
  const certifyThis = certifyWork.bind(null, work.id);
  const revokeThis = revokeCertification.bind(null, work.id);
  const togglePubThis = togglePublished.bind(null, work.id);
  const toggleSaleThis = toggleForSale.bind(null, work.id);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://gerardo-campos-estudio.vercel.app";
  const passportUrl = `${appUrl}/passport/${artist.slug}/${work.slug}`;

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {work.title_es}
          </h1>
          <p className="font-mono text-xs text-neutral-400">{work.slug}</p>
          <QuickToggles
            isPublished={work.is_published}
            isForSale={work.is_for_sale}
            togglePublishedAction={togglePubThis}
            toggleForSaleAction={toggleSaleThis}
          />
        </div>
        <DeleteWorkButton action={deleteThis} />
      </header>

      <section className="rounded-lg border border-neutral-200 bg-white p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-medium">Certificación digital</h2>
            <p className="text-xs text-neutral-500">
              Firma Ed25519 de los metadatos canónicos + hash SHA-256 de la imagen.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <CertifyButton
              certifyAction={certifyThis}
              revokeAction={revokeThis}
              isCertified={work.is_certified}
              blockedReason={blockedReason}
            />
            {work.is_certified && <CopyPassportLinkButton url={passportUrl} />}
          </div>
        </div>
      </section>

      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <WorkForm
          collections={collections ?? []}
          initialValues={{
            title_es: work.title_es,
            title_en: work.title_en,
            slug: work.slug,
            year: work.year,
            technique: work.technique,
            width_cm: work.width_cm,
            height_cm: work.height_cm,
            depth_cm: work.depth_cm,
            edition_number: work.edition_number,
            edition_total: work.edition_total,
            collection_id: work.collection_id,
            description_es: work.description_es,
            description_en: work.description_en,
            inspiration: work.inspiration,
            status: work.status as
              | "available"
              | "sold"
              | "reserved"
              | "private",
            price_usd: work.price_usd,
            is_published: work.is_published,
            primary_image_url: work.primary_image_url,
            additional_images: Array.isArray(work.additional_images)
              ? (work.additional_images as string[])
              : [],
          }}
          action={updateThis}
          submitLabel="Guardar cambios"
          isCertified={work.is_certified}
        />
      </div>
    </div>
  );
}
