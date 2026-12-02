/**
 * Aplica el archivo SQL pasado como argumento al Supabase cloud
 * usando la conexión Postgres directa (variables de .env.production.local).
 *
 * Necesita: SUPABASE_DB_URL en .env.production.local
 *   formato: postgres://postgres.<ref>:<password>@<host>:6543/postgres
 *
 * Uso: node scripts/apply-cloud-migration.mjs supabase/migrations/<file>.sql
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Carga manual de .env.production.local
function loadEnv(file) {
  try {
    const text = readFileSync(file, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!m) continue;
      let val = m[2];
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[m[1]]) process.env[m[1]] = val;
    }
  } catch {
    /* ignore */
  }
}

loadEnv(".env.production.local");
loadEnv(".env.local");

const file = process.argv[2];
if (!file) {
  console.error("Uso: node scripts/apply-cloud-migration.mjs <archivo.sql>");
  process.exit(1);
}

const sql = readFileSync(resolve(file), "utf8");
const dbUrl =
  process.env.SUPABASE_DB_URL ||
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL;

if (!dbUrl) {
  console.error("\n❌ Falta SUPABASE_DB_URL en .env.production.local\n");
  console.error("Para conseguirla:");
  console.error("  1. Entrá a https://supabase.com/dashboard/project/hyodqtztuieflzgkcfky/settings/database");
  console.error("  2. Sección 'Connection string' → modo 'Session' (puerto 5432) o 'Transaction' (6543)");
  console.error("  3. Copiá el URI y pegá tu password donde dice [YOUR-PASSWORD]");
  console.error("");
  console.error("Luego agregá al .env.production.local:");
  console.error('  SUPABASE_DB_URL="postgres://postgres.hyodqtztuieflzgkcfky:TU_PASSWORD@aws-0-us-east-1.pooler.supabase.com:6543/postgres"');
  process.exit(1);
}

let pg;
try {
  pg = (await import("pg")).default;
} catch {
  console.error("❌ Falta el paquete 'pg'. Instalalo con: npm i -D pg");
  process.exit(1);
}

const client = new pg.Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  console.log(`📦 Aplicando: ${file}`);
  await client.query(sql);
  console.log("✅ Aplicado correctamente.");
} catch (err) {
  console.error("❌ Error:", err.message);
  process.exit(1);
} finally {
  await client.end();
}
