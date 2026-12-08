import { generateText, Output } from "ai"
import { z } from "zod"
import { MODEL, clip } from "@/lib/ai"
import { getSql, toDbId } from "@/lib/db"
import { json, readJson, serverError } from "@/lib/http"

export const maxDuration = 60

const schema = z.object({
  flashcards: z.array(z.object({ question: z.string(), answer: z.string() })),
})

export async function POST(request) {
  try {
    const body = (await readJson(request)) ?? {}
    const title = body.documentTitle || "the document"
    const docId = toDbId(body.documentId)
    const sql = getSql()

    if (docId) {
      const cached = await sql`SELECT question, answer FROM flashcards WHERE document_id = ${docId} ORDER BY id`
      if (cached.length > 0) return json({ flashcards: cached })
    }

    let prompt = `Create 5 flashcards for studying the document: "${title}"`
    const content = clip(body.documentContent, 2000)
    if (content) prompt += `\n\nDocument content:\n${content}`

    const { output } = await generateText({
      model: MODEL,
      instructions: "You are a helpful study assistant that creates educational flashcards. Each card has one clear question and a short answer.",
      prompt,
      output: Output.object({ schema }),
    })

    const flashcards = output.flashcards.filter((c) => c.question.trim() && c.answer.trim())

    if (docId && flashcards.length > 0) {
      // Only cache against documents that exist; the insert is a no-op otherwise.
      await sql.transaction([
        sql`DELETE FROM flashcards WHERE document_id = ${docId}`,
        sql`INSERT INTO flashcards (document_id, question, answer)
            SELECT ${docId}, t.question, t.answer
            FROM unnest(${flashcards.map((c) => c.question)}::text[], ${flashcards.map((c) => c.answer)}::text[]) AS t(question, answer)
            WHERE EXISTS (SELECT 1 FROM documents WHERE id = ${docId})`,
      ])
    }

    return json({ flashcards })
  } catch (error) {
    return serverError("Generating flashcards", error)
  }
}
