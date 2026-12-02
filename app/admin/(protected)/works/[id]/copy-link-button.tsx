"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function CopyPassportLinkButton({ url }: { url: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      className="text-xs"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          toast.success("Link del certificado copiado");
        } catch {
          toast.error("No se pudo copiar — copia el link manual");
        }
      }}
    >
      Copiar link del certificado
    </Button>
  );
}
