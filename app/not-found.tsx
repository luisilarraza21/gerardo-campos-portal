import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-50 px-4 text-center">
      <div className="space-y-4">
        <p className="text-xs uppercase tracking-widest text-neutral-400">
          404
        </p>
        <h1 className="text-3xl font-semibold text-neutral-900">
          No encontramos esta página
        </h1>
        <p className="text-neutral-600">
          Puede que el link sea viejo o que la obra ya no esté publicada.
        </p>
        <Link
          href="/"
          className="inline-block rounded-md border border-neutral-900 px-4 py-2 text-sm font-medium hover:bg-neutral-900 hover:text-white"
        >
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
