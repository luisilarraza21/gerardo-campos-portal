/**
 * Reemplaza las portadas (y agrega algunas fotos de galería sueltas) de las
 * obras ya cargadas por gce-load-works.mjs, con la nueva tanda de fotos
 * re-editadas descargada de Drive ("Cambios").
 *
 * - 54 obras: portada re-editada (mismo número de foto, mejor retoque).
 * - 2 obras (40, 68): portada por primera vez (antes no tenían -Editar).
 * - 1 obra (57): corrección explícita, usa P1500488-Editar-2.jpg.
 * - 4 fotos sueltas (523/529/552 -> obra-01, 502 -> obra-50): se agregan a
 *   additional_images, no reemplazan portada.
 *
 * Uso:  node scripts/gce-replace-covers.mjs         (aplica los cambios)
 *       node scripts/gce-replace-covers.mjs --dry   (solo muestra el plan)
 */
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

const DRY = process.argv.includes("--dry");
const ARTIST_SLUG = "gerardo-campos";
const NEW_DIR =
  "C:\\Users\\PCELL\\AppData\\Local\\Temp\\claude\\C--Users-PCELL\\22d87030-447f-4ad7-85ea-ca2e6686df9a\\scratchpad\\drive-cambios";

// numero de foto (sin "P1500" prefix, string completo) -> carpeta/obra NN
const COVER_MAP = {
  P1500222: 55, P1500227: 54, P1500238: 53, P1500255: 52, P1500259: 51,
  P1500273: 49, P1500286: 48, P1500293: 47, P1500296: 46, P1500299: 45,
  P1500307: 44, P1500310: 43, P1500313: 61, P1500317: 41, P1500327: 39,
  P1500331: 38, P1500334: 37, P1500341: 36, P1500347: 35, P1500352: 34,
  P1500354: 33, P1500358: 62, P1500360: 31, P1500363: 64, P1500365: 65,
  P1500371: 66, P1500377: 67, P1500381: 27, P1500392: 26, P1500398: 25,
  P1500400: 24, P1500408: 75, P1500412: 23, P1500419: 74, P1500429: 21,
  P1500438: 20, P1500444: 73, P1500448: 72, P1500451: 17, P1500453: 16,
  P1500458: 60, P1500461: 14, P1500465: 13, P1500470: 12, P1500475: 11,
  P1500480: 10, P1500484: 9, P1500493: 7, P1500504: 56, P1500507: 50,
  P1500510: 5, P1500512: 3, P1500517: 2, P1500520: 1,
};
// P1500324 (obra-40) y P1500385 (obra-68) ya se cargaron con su portada
// correcta vía gce-load-works.mjs — no van acá para no duplicar el upload.
// caso especial: obra 57 usa el archivo "-2" (corrección)
const COVER_FILE_OVERRIDE = { 57: "P1500488-Editar-2.jpg" };

// fotos sueltas que van a additional_images, no a portada
const GALLERY_EXTRAS = [
  { file: "P1500523-Editar.jpg", folder: 1 },
  { file: "P1500529-Editar.jpg", folder: 1 },
  { file: "P1500552-Editar.jpg", folder: 1 },
  { file: "P1500502-Editar.jpg", folder: 50 },
];

const env = Object.fromEntries(
  fs.readFileSync(".env.production.local", "utf8")
    .split("\n").filter(l => l.includes("=") && !l.trim().startsWith("#"))
    .map(l => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const sb = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_LEGACY_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);

const { data: artist } = await sb.from("artists").select("id, slug").eq("slug", ARTIST_SLUG).maybeSingle();
if (!artist) { console.error("Artista no encontrado"); process.exit(1); }

const slugFor = (nn) => `obra-${String(nn).padStart(2, "0")}`;

const upload = async (filePath, slug, prefix) => {
  const ext = filePath.split(".").pop().toLowerCase();
  const key = `${ARTIST_SLUG}/${slug}/${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
  const buf = fs.readFileSync(filePath);
  const { error } = await sb.storage.from("works").upload(key, buf, {
    upsert: true,
    contentType: "image/jpeg",
  });
  if (error) throw new Error(`upload ${filePath}: ${error.message}`);
  return sb.storage.from("works").getPublicUrl(key).data.publicUrl;
};

let coversDone = 0, coversFailed = 0, extrasDone = 0, extrasFailed = 0;

console.log(`\n=== Portadas (${Object.keys(COVER_MAP).length}) ===`);
for (const [num, nn] of Object.entries(COVER_MAP)) {
  const slug = slugFor(nn);
  const fileName = COVER_FILE_OVERRIDE[nn] || `${num}-Editar.jpg`;
  const filePath = path.join(NEW_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    console.error(`  ✗ ${slug}: no existe ${fileName}`);
    coversFailed++;
    continue;
  }

  const { data: work } = await sb.from("works").select("id").eq("artist_id", artist.id).eq("slug", slug).maybeSingle();
  if (!work) {
    console.error(`  ✗ ${slug}: work no encontrado en DB`);
    coversFailed++;
    continue;
  }

  console.log(`  ${slug} <- ${fileName}`);
  if (DRY) { coversDone++; continue; }

  try {
    const url = await upload(filePath, slug, "primary");
    const { error } = await sb.from("works").update({ primary_image_url: url }).eq("id", work.id);
    if (error) throw new Error(error.message);
    coversDone++;
  } catch (e) {
    console.error(`  ✗ ${slug}: ${e.message}`);
    coversFailed++;
  }
}

console.log(`\n=== Fotos de galería extra (${GALLERY_EXTRAS.length}) ===`);
for (const { file, folder } of GALLERY_EXTRAS) {
  const slug = slugFor(folder);
  const filePath = path.join(NEW_DIR, file);
  if (!fs.existsSync(filePath)) {
    console.error(`  ✗ ${slug}: no existe ${file}`);
    extrasFailed++;
    continue;
  }

  const { data: work } = await sb.from("works").select("id, additional_images").eq("artist_id", artist.id).eq("slug", slug).maybeSingle();
  if (!work) {
    console.error(`  ✗ ${slug}: work no encontrado en DB`);
    extrasFailed++;
    continue;
  }

  console.log(`  ${slug} += ${file}`);
  if (DRY) { extrasDone++; continue; }

  try {
    const url = await upload(filePath, slug, "extra");
    const current = Array.isArray(work.additional_images) ? work.additional_images : [];
    const { error } = await sb.from("works").update({ additional_images: [...current, url] }).eq("id", work.id);
    if (error) throw new Error(error.message);
    extrasDone++;
  } catch (e) {
    console.error(`  ✗ ${slug}: ${e.message}`);
    extrasFailed++;
  }
}

console.log(`\n${DRY ? "[DRY] " : ""}Resumen: portadas ${coversDone} ok / ${coversFailed} fallidas · extras ${extrasDone} ok / ${extrasFailed} fallidas.`);
