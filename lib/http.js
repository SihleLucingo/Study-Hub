import "server-only"
import { NextResponse } from "next/server"

export function json(data, status = 200) {
  return NextResponse.json(data, { status })
}

export function badRequest(message) {
  return json({ error: message }, 400)
}

export function serverError(label, error) {
  console.error(`[api] ${label}:`, error)
  return json({ error: `${label} failed` }, 500)
}

export async function readJson(request) {
  try {
    return await request.json()
  } catch {
    return null
  }
}
