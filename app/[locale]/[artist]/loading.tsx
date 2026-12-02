/**
 * Skeleton genérico para todas las rutas públicas del artista.
 * Aparece mientras los Server Components hacen fetch a Supabase.
 */
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="mb-8 h-10 w-1/2 animate-pulse rounded-md bg-gce-structure-soft" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="aspect-square animate-pulse rounded-lg bg-gce-structure-soft" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-gce-structure-soft" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-gce-structure-soft" />
          </div>
        ))}
      </div>
    </div>
  );
}
