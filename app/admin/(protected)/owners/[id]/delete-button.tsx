"use client";

import { useTransition } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export function DeleteOwnerButton({
  action,
}: {
  action: () => Promise<{ error?: string } | void>;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <Dialog>
      <DialogTrigger
        className={
          buttonVariants({ variant: "ghost" }) + " text-red-600 hover:bg-red-50"
        }
      >
        Eliminar
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>¿Eliminar este coleccionista?</DialogTitle>
          <DialogDescription>
            Solo se puede eliminar si no tiene obras en su poder. El historial de
            propiedad (ownership_records ya cerrados) NO se borra para mantener
            auditoría.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose className={buttonVariants({ variant: "ghost" })}>
            Cancelar
          </DialogClose>
          <Button
            variant="destructive"
            disabled={isPending}
            onClick={() => {
              startTransition(async () => {
                const res = await action();
                if (res?.error) toast.error(res.error);
              });
            }}
          >
            {isPending ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
