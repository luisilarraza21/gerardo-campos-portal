import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPlaceholderKey } from "@/lib/crypto/keys";
import { GenerateKeysForm } from "./generate-keys-form";
import { ProfileForm } from "./profile-form";

export const metadata = { title: "Ajustes · Admin" };

export default async function SettingsPage() {
  const { artist } = await requireArtist();
  const admin = createAdminClient();
  const { data: full } = await admin
    .from("artists")
    .select("*")
    .eq("id", artist.id)
    .maybeSingle();

  if (!full) {
    return (
      <p className="text-sm text-red-700">No se pudo cargar tu perfil.</p>
    );
  }

  const hasRealKeys =
    !isPlaceholderKey(full.public_key) &&
    !isPlaceholderKey(full.private_key_encrypted);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Ajustes</h1>
        <p className="text-sm text-neutral-500">
          Perfil del artista y claves de certificación.
        </p>
      </header>

      <section className="rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="mb-4 text-base font-medium">Perfil</h2>
        <ProfileForm
          initialValues={{
            name: full.name,
            legal_name: full.legal_name,
            tagline_es: full.tagline_es,
            tagline_en: full.tagline_en,
            bio_es: full.bio_es,
            bio_en: full.bio_en,
            primary_color: full.primary_color,
            instagram: full.instagram,
            email: full.email,
            signature_image_url: full.signature_image_url,
          }}
        />
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="text-base font-medium">Claves de certificación</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Ed25519. La clave pública es visible en cada certificado; la privada
          vive encriptada con AES-256-GCM y se usa solo al firmar.
        </p>

        <div className="mt-5 space-y-4">
          {hasRealKeys ? (
            <>
              <div>
                <div className="text-xs uppercase tracking-wider text-neutral-500">
                  Clave pública (hex)
                </div>
                <code className="mt-1 block break-all rounded-md bg-neutral-50 p-3 font-mono text-xs">
                  {full.public_key}
                </code>
              </div>
              <details className="rounded-md border border-red-200 bg-red-50/40 p-4">
                <summary className="cursor-pointer text-sm font-medium text-red-900">
                  Regenerar claves (peligroso)
                </summary>
                <div className="mt-3 space-y-3 text-sm text-red-900/80">
                  <p>
                    Regenerar invalida{" "}
                    <strong>todos los certificados firmados anteriormente</strong>.
                    Las obras quedan con <code>is_certified = false</code> y
                    necesitan re-certificarse.
                  </p>
                  <p>
                    Para confirmar, escribe <code>REGENERAR</code> exactamente.
                  </p>
                  <GenerateKeysForm requireConfirm />
                </div>
              </details>
            </>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-neutral-700">
                Todavía no generaste tu par de claves. Una sola vez:
              </p>
              <GenerateKeysForm requireConfirm={false} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
