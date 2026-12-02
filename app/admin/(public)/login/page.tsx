/**
 * Login del panel admin — email + contraseña (Supabase Auth).
 */
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./login-form";

export const metadata = {
  title: "Iniciar sesión · GC Estudio",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/admin");
  }

  const params = await searchParams;

  return (
    <div className="grid min-h-dvh place-items-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm space-y-6">
        <header className="space-y-1 text-center">
          <p className="text-xs uppercase tracking-widest text-neutral-400">
            Gerardo Campos Estudio
          </p>
          <h1 className="text-xl font-semibold text-neutral-900">
            Acceso al panel del artista
          </h1>
        </header>

        <LoginForm nextUrl={params.next ?? "/admin"} />

        {params.error && (
          <p className="text-center text-xs text-red-600">{params.error}</p>
        )}
      </div>
    </div>
  );
}
