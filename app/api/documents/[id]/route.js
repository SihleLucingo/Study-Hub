import { getSql, toDbId } from "@/lib/db"
import { badRequest, json, readJson, serverError } from "@/lib/http"

export async function GET(request, { params }) {
  const id = toDbId((await params).id)
  if (!id) return json({ error: "Document not found" }, 404)

  try {
    const [document] = await getSql()`SELECT * FROM documents WHERE id = ${id}`
    if (!document) return json({ error: "Document not found" }, 404)
    return json({ document })
  } catch (error) {
    return serverError("Loading document", error)
  }
}

export async function PUT(request, { params }) {
  const id = toDbId((await params).id)
  if (!id) return json({ error: "Document not found" }, 404)
  const body = await readJson(request)
  if (!body) return badRequest("Invalid request body")

  try {
    const rows = await getSql()`
      UPDATE documents
      SET title = COALESCE(${body.title || null}, title),
          content = COALESCE(${body.content ?? null}, content),
          updated_at = now()
      WHERE id = ${id}
      RETURNING id`
    if (rows.length === 0) return json({ error: "Document not found" }, 404)
    return json({ success: true, message: "Document updated successfully" })
  } catch (error) {
    return serverError("Updating document", error)
  }
}

export async function DELETE(request, { params }) {
  const id = toDbId((await params).id)
  const userId = new URL(request.url).searchParams.get("user_id")
  if (!userId) return badRequest("user_id is required")
  if (!id) return json({ success: true })

  try {
    await getSql()`DELETE FROM documents WHERE id = ${id} AND user_id = ${userId}`
    return json({ success: true })
  } catch (error) {
    return serverError("Deleting document", error)
  }
}
