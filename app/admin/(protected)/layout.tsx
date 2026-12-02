/**
 * Layout protegido del panel admin.
 * Cargamos el artist una sola vez acá y lo pasamos por header al child.
 * El proxy.ts ya filtra request sin sesión; doble check con redirect server-side.
 */
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminSidebar, AdminMobileMenu } from "@/components/admin/sidebar";
import { Toaster } from "@/components/ui/sonner";

export const metadata = {
  title: "Admin · GC Estudio",
  description: "Panel de gestión del artista",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: artist } = await supabase
    .from("artists")
    .select("id, slug, name")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  return (
    <div data-admin className="min-h-dvh bg-neutral-50 text-neutral-900">
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <AdminMobileMenu />
            <span className="text-sm font-semibold tracking-tight">
              Gerardo Campos Estudio
            </span>
            {artist && (
              <span className="hidden rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600 sm:inline">
                {artist.name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-neutral-500 sm:block">
              {user.email}
            </span>
            <form action="/api/auth/signout" method="post">
              <button
                type="submit"
                className="text-xs text-neutral-500 hover:text-neutral-900"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[200px_1fr]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <AdminSidebar />
        </aside>
        <main>{children}</main>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
