// Applies db/migrations/*.sql in number order to the database in DATABASE_URL,
// then runs each file's "-- check:" query and fails unless it reads true.
//
//   pnpm db:migrate            apply pending migrations, then check all
//   pnpm db:migrate --dry-run  list what would run, change nothing
//
// Reads DATABASE_URL from the environment or from .env.local
// (run `vercel env pull .env.local --yes` first). Never prints the value.

import { readFileSync, readdirSync, existsSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { Client } from "@neondatabase/serverless"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const migrationsDir = join(root, "db", "migrations")
const dryRun = process.argv.includes("--dry-run")

function loadEnvLocal() {
  const file = join(root, ".env.local")
  if (!existsSync(file)) return
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^["']|["']$/g, "")
  }
}

loadEnvLocal()

const url = process.env.DATABASE_URL
if (!url) {
  console.error("DATABASE_URL is not set. Run `vercel env pull .env.local --yes` first.")
  process.exit(1)
}

const files = readdirSync(migrationsDir)
  .filter((f) => /^\d{3}_.+\.sql$/.test(f))
  .sort()

const client = new Client({ connectionString: url })
await client.connect()

try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name        TEXT PRIMARY KEY,
      applied_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `)
  const { rows } = await client.query("SELECT name FROM schema_migrations")
  const applied = new Set(rows.map((r) => r.name))

  for (const file of files) {
    const sqlText = readFileSync(join(migrationsDir, file), "utf8")
    const check = sqlText.match(/^--\s*check:\s*(.+)$/m)?.[1]

    if (!applied.has(file)) {
      if (dryRun) {
        console.log(`would apply ${file}`)
        continue
      }
      await client.query("BEGIN")
      try {
        await client.query(sqlText)
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file])
        await client.query("COMMIT")
        console.log(`applied ${file}`)
      } catch (err) {
        await client.query("ROLLBACK")
        throw new Error(`${file} failed: ${err.message}`)
      }
    }

    if (!check) {
      console.log(`${file}: no check query`)
      continue
    }
    if (dryRun && !applied.has(file)) continue
    const result = await client.query(check)
    const value = Object.values(result.rows[0] ?? {})[0]
    console.log(`${file}: check reads ${value}`)
    if (value !== true) process.exitCode = 1
  }
} finally {
  await client.end()
}
