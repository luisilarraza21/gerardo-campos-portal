/**
 * Layout neutral para rutas /admin públicas (login).
 * NO chequea sesión (sino sería loop con /admin/login).
 * Sustituye al AdminLayout protegido para este sub-árbol.
 */
import { Toaster } from "@/components/ui/sonner";

export const metadata = {
  title: "Iniciar sesión · GC Estudio",
};

export default function AdminPublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div data-admin className="min-h-dvh bg-neutral-50 text-neutral-900">
      {children}
      <Toaster position="top-right" />
    </div>
  );
}
