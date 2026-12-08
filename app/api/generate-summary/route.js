import { generateText } from "ai"
import { MODEL, clip } from "@/lib/ai"
import { getSql, toDbId } from "@/lib/db"
import { json, readJson, serverError } from "@/lib/http"

export const maxDuration = 60

export async function POST(request) {
  try {
    const body = (await readJson(request)) ?? {}
    const title = body.documentTitle || "the document"
    const docId = toDbId(body.documentId)
    const sql = getSql()

    if (docId) {
      const cached = await sql`SELECT content FROM summaries WHERE document_id = ${docId} ORDER BY created_at DESC, id DESC LIMIT 1`
      if (cached.length > 0) return json({ summary: cached[0].content })
    }

    let prompt = `Create a comprehensive summary of the following document: "${title}"`
    const content = clip(body.documentContent, 3000)
    if (content) prompt += `\n\nDocument content:\n${content}`
    prompt += "\n\nInclude key points, main concepts, and important takeaways. Format it in a clear, easy-to-read way with bullet points or sections."

    const { text } = await generateText({
      model: MODEL,
      instructions: "You are a helpful study assistant that creates concise, informative summaries of educational content.",
      prompt,
    })

    if (docId && text) {
      await sql.transaction([
        sql`DELETE FROM summaries WHERE document_id = ${docId}`,
        sql`INSERT INTO summaries (document_id, content)
            SELECT id, ${text} FROM documents WHERE id = ${docId}`,
      ])
    }

    return json({ summary: text })
  } catch (error) {
    return serverError("Generating summary", error)
  }
}
