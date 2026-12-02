import Link from "next/link";
import { ImportForm } from "./import-form";

export const metadata = { title: "Importar obras · Admin" };

export default function ImportWorksPage() {
  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/admin/works"
          className="text-sm text-neutral-500 hover:text-neutral-900"
        >
          ← Obras
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Importar obras desde CSV
        </h1>
        <p className="text-sm text-neutral-500">
          Sube un archivo CSV con tus obras. Si una fila tiene un{" "}
          <code>slug</code> que ya existe, se actualiza; si no, se crea.
        </p>
      </header>

      <section className="rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="mb-2 text-sm font-medium">Plantilla esperada</h2>
        <p className="mb-3 text-xs text-neutral-500">
          Cabeceras requeridas: <code>title_es</code>,{" "}
          <code>primary_image_url</code>, <code>year</code>. Las demás son
          opcionales. Toma el formato exacto desde el{" "}
          <a
            href="/api/admin/works.csv"
            className="text-neutral-700 underline"
          >
            CSV export
          </a>{" "}
          de tus obras actuales.
        </p>
        <div className="rounded-md border border-neutral-200 bg-neutral-50 p-3 font-mono text-[11px] text-neutral-600 overflow-x-auto">
          slug,title_es,title_en,collection_slug,year,technique,width_cm,height_cm,depth_cm,edition_number,edition_total,status,price_usd,price_display,is_for_sale,is_published,is_certified,primary_image_url,description_es,description_en,inspiration
        </div>
        <ul className="mt-3 list-disc pl-5 text-xs text-neutral-500">
          <li>
            <code>price_display</code>: <code>public</code> · <code>consult</code> · <code>sold</code>
          </li>
          <li>
            <code>status</code>: <code>available</code> · <code>sold</code> · <code>reserved</code> · <code>private</code>
          </li>
          <li>
            <code>is_for_sale</code> / <code>is_published</code>:{" "}
            <code>true</code> / <code>false</code>
          </li>
          <li>
            <code>collection_slug</code> debe coincidir con una colección
            existente del artista (si no coincide, la obra queda sin colección).
          </li>
        </ul>
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="mb-3 text-sm font-medium">Subir CSV</h2>
        <ImportForm />
      </section>
    </div>
  );
}
