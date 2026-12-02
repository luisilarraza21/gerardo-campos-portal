"use server";

import { revalidatePath } from "next/cache";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/utils/slug";

/**
 * Importa obras desde CSV.
 *
 * Cabeceras esperadas (en cualquier orden, las desconocidas se ignoran):
 *   slug, title_es, title_en, collection_slug, year, technique,
 *   width_cm, height_cm, depth_cm, edition_number, edition_total,
 *   status, price_usd, price_display, is_for_sale, is_published,
 *   primary_image_url, description_es, description_en, inspiration
 *
 * Reglas:
 *   - `title_es` y `primary_image_url` son obligatorios. `year` también.
 *   - Si la fila tiene `slug` y ya existe → UPDATE de los campos.
 *   - Si no tiene `slug` → autogenerado de `title_es`.
 *   - `collection_slug` se resuelve a `collection_id`.
 *   - `is_published`, `is_for_sale` parsean "true"/"1"/"yes"/"sí" como true.
 */

function parseBool(v: string): boolean {
  return /^(true|1|yes|sí|si|y|x)$/i.test(v.trim());
}
function parseNumOrNull(v: string): number | null {
  if (!v || !v.trim()) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQ) {
      if (c === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (c === '"') {
        inQ = false;
      } else {
        cur += c;
      }
    } else {
      if (c === '"') inQ = true;
      else if (c === ",") {
        out.push(cur);
        cur = "";
      } else cur += c;
    }
  }
  out.push(cur);
  return out;
}

function parseCsv(text: string): { header: string[]; rows: Record<string, string>[] } {
  // Normalizar EOLs
  const lines = text.replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim());
  if (lines.length === 0) return { header: [], rows: [] };
  const header = parseCsvLine(lines[0]!).map((h) => h.trim());
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]!);
    const obj: Record<string, string> = {};
    header.forEach((h, j) => {
      obj[h] = (cols[j] ?? "").trim();
    });
    rows.push(obj);
  }
  return { header, rows };
}

export type ImportResult = {
  total: number;
  created: number;
  updated: number;
  errors: Array<{ row: number; slug?: string; reason: string }>;
};

export async function importWorksCsv(formData: FormData): Promise<ImportResult> {
  const file = formData.get("csv") as File | null;
  if (!file || file.size === 0) {
    return { total: 0, created: 0, updated: 0, errors: [{ row: 0, reason: "No se subió ningún archivo" }] };
  }
  const text = await file.text();
  const { rows } = parseCsv(text);

  const { artist } = await requireArtist();
  const admin = createAdminClient();

  // Pre-cargar colecciones para mapear slug → id
  const { data: colsData } = await admin
    .from("collections")
    .select("id, slug")
    .eq("artist_id", artist.id);
  const collectionBySlug = new Map<string, string>(
    (colsData ?? []).map((c) => [c.slug, c.id]),
  );

  const result: ImportResult = { total: rows.length, created: 0, updated: 0, errors: [] };

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    const rowNum = i + 2; // 1-based + header
    try {
      const titleEs = row.title_es?.trim();
      const primaryImage = row.primary_image_url?.trim();
      const yearN = parseNumOrNull(row.year ?? "");

      if (!titleEs) throw new Error("title_es vacío");
      if (!primaryImage) throw new Error("primary_image_url vacío");
      if (!yearN) throw new Error("year inválido");

      const slug = row.slug?.trim() || slugify(titleEs);
      const colSlug = row.collection_slug?.trim();
      const collectionId = colSlug ? collectionBySlug.get(colSlug) ?? null : null;

      const payload = {
        artist_id: artist.id,
        slug,
        title_es: titleEs,
        title_en: row.title_en?.trim() || null,
        collection_id: collectionId,
        year: yearN,
        technique: row.technique?.trim() || null,
        width_cm: parseNumOrNull(row.width_cm ?? ""),
        height_cm: parseNumOrNull(row.height_cm ?? ""),
        depth_cm: parseNumOrNull(row.depth_cm ?? ""),
        edition_number: parseNumOrNull(row.edition_number ?? "") ?? 1,
        edition_total: parseNumOrNull(row.edition_total ?? "") ?? 1,
        status:
          (row.status?.trim() as "available" | "sold" | "reserved" | "private") ||
          "available",
        price_usd: parseNumOrNull(row.price_usd ?? ""),
        price_display:
          (row.price_display?.trim() as "public" | "consult" | "sold") ||
          "consult",
        is_for_sale: parseBool(row.is_for_sale ?? ""),
        is_published: parseBool(row.is_published ?? ""),
        primary_image_url: primaryImage,
        description_es: row.description_es?.trim() || null,
        description_en: row.description_en?.trim() || null,
        inspiration: row.inspiration?.trim() || null,
      };

      // Existe?
      const { data: existing } = await admin
        .from("works")
        .select("id")
        .eq("artist_id", artist.id)
        .eq("slug", slug)
        .maybeSingle();

      if (existing) {
        const { error } = await admin
          .from("works")
          .update(payload)
          .eq("id", existing.id);
        if (error) throw new Error(error.message);
        result.updated++;
      } else {
        const { error } = await admin.from("works").insert(payload);
        if (error) throw new Error(error.message);
        result.created++;
      }
    } catch (e) {
      result.errors.push({
        row: rowNum,
        slug: row.slug,
        reason: e instanceof Error ? e.message : "Error desconocido",
      });
    }
  }

  revalidatePath("/admin/works");
  return result;
}
