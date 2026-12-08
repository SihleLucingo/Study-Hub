import { getSql, toDbId } from "@/lib/db"
import { json, serverError } from "@/lib/http"

export async function GET(request, { params }) {
  const documentId = toDbId((await params).documentId)
  if (!documentId) return json({ messages: [] })

  try {
    const messages = await getSql()`
      SELECT id, document_id, role, content, created_at
      FROM chat_messages WHERE document_id = ${documentId}
      ORDER BY created_at, id`
    return json({ messages })
  } catch (error) {
    return serverError("Loading chat history", error)
  }
}
