import { getSql, toDbId } from "@/lib/db"
import { badRequest, json, readJson, serverError } from "@/lib/http"

export async function POST(request) {
  const body = await readJson(request)
  const documentId = toDbId(body?.document_id)
  const role = body?.role
  const content = body?.content
  if (!documentId || (role !== "user" && role !== "assistant") || typeof content !== "string" || !content) {
    return badRequest("document_id, role (user or assistant) and content are required")
  }

  try {
    const [row] = await getSql()`
      INSERT INTO chat_messages (document_id, role, content)
      SELECT id, ${role}, ${content} FROM documents WHERE id = ${documentId}
      RETURNING id`
    if (!row) return json({ error: "Document not found" }, 404)
    return json({ success: true, message_id: row.id })
  } catch (error) {
    return serverError("Saving chat message", error)
  }
}
