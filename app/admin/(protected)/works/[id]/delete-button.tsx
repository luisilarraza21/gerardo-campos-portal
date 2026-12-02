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

export function DeleteWorkButton({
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
        Eliminar obra
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>¿Eliminar esta obra?</DialogTitle>
          <DialogDescription>
            Se elimina la obra, sus tokens NFC/QR asociados y su historial de
            propiedad. Las imágenes en Storage no se borran automáticamente.
            Esta acción no se puede deshacer.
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
            {isPending ? "Eliminando..." : "Eliminar obra"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
