/**
 * Carga obras a Supabase (proyecto GCE) desde las carpetas numeradas que
 * agrupó el usuario en Downloads\Gerardo Campos - Fotos Tienda.
 *
 * Por carpeta NN no vacía:
 *   - portada = archivo "-Editar" (fondo blanco) o, si no hay, el primero
 *   - galería = el resto
 *   - sube a bucket `works` en gerardo-campos/obra-NN/...
 *   - inserta work: title placeholder "Obra NN", despublicada, sin precio
 * Idempotente: si ya existe un work con slug obra-NN para el artista, lo salta.
 *
 * Uso:  node scripts/gce-load-works.mjs            (sube todo lo no cargado)
 *       node scripts/gce-load-works.mjs --dry      (solo muestra plan)
 */
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

const DRY = process.argv.includes("--dry");
const ROOT = "C:\\Users\\PCELL\\Downloads\\Gerardo Campos - Fotos Tienda";
const ARTIST_SLUG = "gerardo-campos";

const env = Object.fromEntries(
  fs.readFileSync(".env.production.local", "utf8")
    .split("\n").filter(l => l.includes("=") && !l.trim().startsWith("#"))
    .map(l => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const sb = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_LEGACY_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const ctype = (f) => {
  const e = f.toLowerCase().split(".").pop();
  return e === "png" ? "image/png" : e === "webp" ? "image/webp" : "image/jpeg";
};

const { data: artist } = await sb.from("artists").select("id, slug").eq("slug", ARTIST_SLUG).maybeSingle();
if (!artist) { console.error("Artista no encontrado"); process.exit(1); }

// slugs ya cargados (para idempotencia)
const { data: existing } = await sb.from("works").select("slug").eq("artist_id", artist.id);
const have = new Set((existing || []).map(w => w.slug));

const folders = fs.readdirSync(ROOT, { withFileTypes: true })
  .filter(d => d.isDirectory() && /^\d+$/.test(d.name))
  .map(d => d.name)
  .sort((a, b) => Number(a) - Number(b));

let created = 0, skipped = 0, empty = 0;
const pending = [];
for (const nn of folders) {
  const dir = path.join(ROOT, nn);
  const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  if (files.length === 0) { empty++; continue; }

  const num = String(nn).padStart(2, "0");
  const slug = `obra-${num}`;
  if (have.has(slug)) { skipped++; continue; }

  const editar = files.find(f => /editar/i.test(f));
  // Solo "listas": deben tener su portada -Editar. Sin --force, se posponen.
  if (!editar && !process.argv.includes("--force")) {
    pending.push(`${nn} (${files.join(", ")})`);
    continue;
  }
  const primary = editar || files[0];
  const gallery = files.filter(f => f !== primary);

  console.log(`\nCarpeta ${nn} -> ${slug}  portada=${primary}  galería=${gallery.length}`);
  if (DRY) { created++; continue; }

  // subir portada
  const upload = async (file, prefix) => {
    const ext = file.split(".").pop().toLowerCase();
    const key = `${ARTIST_SLUG}/${slug}/${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,6)}.${ext}`;
    const buf = fs.readFileSync(path.join(dir, file));
    const { error } = await sb.storage.from("works").upload(key, buf, { upsert: true, contentType: ctype(file) });
    if (error) throw new Error(`upload ${file}: ${error.message}`);
    return sb.storage.from("works").getPublicUrl(key).data.publicUrl;
  };

  const primaryUrl = await upload(primary, "primary");
  const galleryUrls = [];
  for (const g of gallery) galleryUrls.push(await upload(g, "extra"));

  const { error } = await sb.from("works").insert({
    artist_id: artist.id,
    slug,
    title_es: `Obra ${num}`,
    title_en: null,
    year: 2024,
    status: "available",
    is_published: false,
    is_for_sale: false,
    price_usd: null,
    primary_image_url: primaryUrl,
    additional_images: galleryUrls,
  });
  if (error) { console.error(`  ERROR insert ${slug}: ${error.message}`); continue; }
  created++;
  console.log(`  ✓ creada (${1 + galleryUrls.length} fotos)`);
}

console.log(`\n${DRY ? "[DRY] " : ""}Resumen: ${created} creadas, ${skipped} ya existían, ${empty} carpetas vacías.`);
if (pending.length) {
  console.log(`\n${pending.length} carpetas SIN portada -Editar (pospuestas hasta que agregues la foto de fondo blanco):`);
  pending.forEach(p => console.log(`  - carpeta ${p}`));
}
