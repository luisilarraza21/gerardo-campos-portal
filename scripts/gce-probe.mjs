import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

const env = Object.fromEntries(
  fs.readFileSync(".env.production.local", "utf8")
    .split("\n").filter(l => l.includes("=") && !l.trim().startsWith("#"))
    .map(l => { const i = l.indexOf("="); return [l.slice(0,i).trim(), l.slice(i+1).trim()]; })
);
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_LEGACY_SERVICE_ROLE_KEY;
console.log("URL:", url);
const sb = createClient(url, key, { auth: { persistSession: false } });

// 1) artist gerardo-campos
const { data: artist, error: aerr } = await sb.from("artists")
  .select("id, slug, name").eq("slug", "gerardo-campos").maybeSingle();
console.log("artist:", artist, aerr?.message || "");

// 2) sample work columns
const { data: w, error: werr } = await sb.from("works").select("*").limit(1);
console.log("works columns:", w?.[0] ? Object.keys(w[0]) : "(no rows)", werr?.message || "");
if (w?.[0]) console.log("sample work:", JSON.stringify(w[0], null, 1).slice(0, 800));

// 3) count existing works for artist
if (artist) {
  const { count } = await sb.from("works").select("*", { count: "exact", head: true }).eq("artist_id", artist.id);
  console.log("existing works for artist:", count);
}

// 4) buckets
const { data: buckets, error: berr } = await sb.storage.listBuckets();
console.log("buckets:", buckets?.map(b => `${b.name}(public=${b.public})`).join(", "), berr?.message || "");
