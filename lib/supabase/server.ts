/**
 * Cliente Supabase para Server Components, Route Handlers y Server Actions.
 * Lee/escribe cookies para mantener la sesión del usuario.
 * RLS aplica usando el JWT del usuario autenticado.
 *
 * Next 16: cookies() es async.
 */
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // En Server Components la cookie no puede mutarse;
            // el proxy.ts se encarga del refresh.
          }
        },
      },
    },
  );
}
