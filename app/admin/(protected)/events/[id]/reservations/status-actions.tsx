"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { setReservationStatus } from "../../actions";

export function ReservationStatusActions({
  id,
  currentStatus,
}: {
  id: string;
  currentStatus: string;
}) {
  const [isPending, startTransition] = useTransition();

  const opts: { status: "confirmed" | "cancelled" | "attended" | "no_show"; label: string; className: string }[] = [
    { status: "attended", label: "Vino", className: "text-emerald-700" },
    { status: "no_show", label: "No vino", className: "text-amber-700" },
    { status: "cancelled", label: "Cancelar", className: "text-red-700" },
  ];

  return (
    <div className="flex flex-wrap gap-2 text-xs">
      {opts.map((o) => (
        <button
          key={o.status}
          type="button"
          disabled={isPending || currentStatus === o.status}
          onClick={() => {
            startTransition(async () => {
              const res = await setReservationStatus(id, o.status);
              if (res?.error) toast.error(res.error);
              else toast.success(`Marcada como "${o.label}"`);
            });
          }}
          className={`rounded border border-neutral-300 px-2 py-0.5 hover:bg-neutral-100 disabled:opacity-30 ${o.className}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
