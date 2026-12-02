/**
 * Da acceso al admin de GCE a un correo: crea (si no existe) el usuario en
 * Supabase Auth y lo setea como owner_user_id del artista gerardo-campos.
 * Uso: node scripts/gce-grant-access.mjs correo@dominio.com
 */
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

const EMAIL = (process.argv[2] || "").trim().toLowerCase();
if (!EMAIL) { console.error("Falta el correo"); process.exit(1); }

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

// 1) ¿ya existe el usuario?
let userId = null;
const { data: list } = await sb.auth.admin.listUsers({ page: 1, perPage: 1000 });
const found = list?.users?.find(u => (u.email || "").toLowerCase() === EMAIL);
if (found) {
  userId = found.id;
  console.log("Usuario ya existía:", userId);
} else {
  const { data: created, error } = await sb.auth.admin.createUser({
    email: EMAIL,
    email_confirm: true,
  });
  if (error) { console.error("Error creando usuario:", error.message); process.exit(1); }
  userId = created.user.id;
  console.log("Usuario creado:", userId);
}

// 2) owner actual del artista
const { data: artist } = await sb.from("artists")
  .select("id, slug, owner_user_id").eq("slug", "gerardo-campos").maybeSingle();
console.log("owner_user_id actual:", artist.owner_user_id);

// 3) setear owner
const { error: uerr } = await sb.from("artists")
  .update({ owner_user_id: userId }).eq("id", artist.id);
if (uerr) { console.error("Error seteando owner:", uerr.message); process.exit(1); }
console.log(`✓ ${EMAIL} ahora es owner de gerardo-campos. Entrar por magic link en /admin/login`);
