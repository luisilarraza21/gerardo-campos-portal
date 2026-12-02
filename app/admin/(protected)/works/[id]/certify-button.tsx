"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function CertifyButton({
  certifyAction,
  revokeAction,
  isCertified,
  blockedReason,
}: {
  certifyAction: () => Promise<{ error?: string; success?: boolean } | void>;
  revokeAction: () => Promise<{ error?: string; success?: boolean } | void>;
  isCertified: boolean;
  blockedReason: string | null;
}) {
  const [isPending, startTransition] = useTransition();

  if (blockedReason && !isCertified) {
    return (
      <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        {blockedReason}
      </div>
    );
  }

  if (isCertified) {
    return (
      <div className="space-y-2">
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
          Obra certificada. Su firma está visible en la página del certificado.
        </div>
        <Button
          variant="ghost"
          disabled={isPending}
          onClick={() => {
            startTransition(async () => {
              const res = await revokeAction();
              if (res?.error) toast.error(res.error);
              else if (res?.success) toast.success("Certificación revocada");
            });
          }}
          className="text-xs text-red-600"
        >
          {isPending ? "Revocando..." : "Revocar certificación"}
        </Button>
      </div>
    );
  }

  return (
    <Button
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          const res = await certifyAction();
          if (res?.error) toast.error(res.error);
          else if (res?.success) toast.success("Obra certificada");
        });
      }}
    >
      {isPending ? "Certificando..." : "Certificar obra"}
    </Button>
  );
}
