/**
 * Helper para refrescar la sesión de Supabase en cada request.
 * Usado desde proxy.ts en la raíz del proyecto.
 *
 * Next 16: el archivo de bordes se llama proxy.ts (antes middleware.ts).
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // Importante: no remover esta línea. supabase.auth.getUser() refresca el
  // token si está por expirar; sin esto, los Server Components no recogen
  // la sesión actualizada.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protección de /admin: si no hay sesión y la ruta no es la de login, redirigir.
  const url = request.nextUrl;
  const isAdminRoute = url.pathname.startsWith("/admin");
  const isLoginRoute = url.pathname === "/admin/login";

  if (isAdminRoute && !isLoginRoute && !user) {
    const redirectUrl = url.clone();
    redirectUrl.pathname = "/admin/login";
    redirectUrl.searchParams.set("next", url.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}
