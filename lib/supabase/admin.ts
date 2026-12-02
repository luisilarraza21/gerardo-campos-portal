/**
 * Cliente Supabase con SERVICE_ROLE — salta RLS.
 * SOLO server-side. Nunca importar desde Client Components ni Edge runtime
 * que se ejecute en el browser. Usar para onboarding de artistas, seeds,
 * lectura del log de verifications, escritura de tokens NFC/QR, etc.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export function createAdminClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY no configurada");
  }

  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}
