import { getSql } from "@/lib/db"
import { badRequest, json, readJson, serverError } from "@/lib/http"

// The list leaves out `content` (PDFs and images are stored as data) to keep
// responses small; open a single document to read it.
export async function GET(request) {
  const userId = new URL(request.url).searchParams.get("user_id")
  if (!userId) return badRequest("user_id is required")

  try {
    const documents = await getSql()`
      SELECT id, user_id, title, type, url, created_at, updated_at
      FROM documents WHERE user_id = ${userId}
      ORDER BY updated_at DESC`
    return json({ documents })
  } catch (error) {
    return serverError("Loading documents", error)
  }
}

export async function POST(request) {
  const body = await readJson(request)
  const userId = body?.user_id != null ? String(body.user_id) : ""
  const title = typeof body?.title === "string" ? body.title.trim() : ""
  if (!userId || !title) return badRequest("user_id and title are required")

  try {
    const [row] = await getSql()`
      INSERT INTO documents (user_id, title, content, type, url)
      VALUES (${userId}, ${title}, ${body.content ?? ""}, ${body.type || "text"}, ${body.url ?? null})
      RETURNING id`
    return json({ success: true, document_id: row.id })
  } catch (error) {
    return serverError("Creating document", error)
  }
}
