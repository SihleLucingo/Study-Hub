import "server-only"
import { neon } from "@neondatabase/serverless"

// Neon over HTTP: one round trip per query, no pool to manage on Vercel Functions.
// Created on first use so `next build` works before DATABASE_URL exists.
let client = null

export function getSql() {
  if (!client) {
    const url = process.env.DATABASE_URL
    if (!url) {
      throw new Error("DATABASE_URL is not set. Connect a Neon database to the Vercel project and run `vercel env pull .env.local --yes`.")
    }
    client = neon(url)
  }
  return client
}

const MAX_INT = 2147483647

// Document ids from the browser can be strings, or local ids that never reached
// the database. Returns a valid integer id or null.
export function toDbId(value) {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 && n <= MAX_INT ? n : null
}
