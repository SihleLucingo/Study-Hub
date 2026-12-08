import { generateText, Output } from "ai"
import { z } from "zod"
import { MODEL, clip } from "@/lib/ai"
import { getSql, toDbId } from "@/lib/db"
import { json, readJson, serverError } from "@/lib/http"

export const maxDuration = 60

const schema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()).describe("Exactly 4 answer choices"),
      correctAnswer: z.number().int().describe("Index of the correct option, 0 to 3"),
    }),
  ),
})

export async function POST(request) {
  try {
    const body = (await readJson(request)) ?? {}
    const title = body.documentTitle || "the document"
    const docId = toDbId(body.documentId)
    const sql = getSql()

    if (docId) {
      const cached = await sql`
        SELECT qq.question, qq.options, qq.correct_answer AS "correctAnswer"
        FROM quiz_questions qq
        WHERE qq.quiz_id = (SELECT id FROM quizzes WHERE document_id = ${docId} ORDER BY created_at DESC, id DESC LIMIT 1)
        ORDER BY qq.id`
      if (cached.length > 0) return json({ questions: cached })
    }

    let prompt = `Create a 5-question multiple choice quiz for the document: "${title}"`
    const content = clip(body.documentContent, 2000)
    if (content) prompt += `\n\nDocument content:\n${content}`

    const { output } = await generateText({
      model: MODEL,
      instructions: "You are a helpful study assistant that creates educational quizzes. Every question has exactly 4 options and one correct answer.",
      prompt,
      output: Output.object({ schema }),
    })

    const questions = output.questions.filter(
      (q) => q.question.trim() && q.options.length >= 2 && q.correctAnswer >= 0 && q.correctAnswer < q.options.length,
    )

    if (docId && questions.length > 0) {
      await sql`
        WITH doc AS (SELECT id FROM documents WHERE id = ${docId}),
        quiz AS (
          INSERT INTO quizzes (document_id, title) SELECT id, ${title} FROM doc RETURNING id
        )
        INSERT INTO quiz_questions (quiz_id, question, options, correct_answer)
        SELECT quiz.id, t.question, t.options::jsonb, t.correct
        FROM quiz,
             unnest(${questions.map((q) => q.question)}::text[],
                    ${questions.map((q) => JSON.stringify(q.options))}::text[],
                    ${questions.map((q) => q.correctAnswer)}::int[]) WITH ORDINALITY AS t(question, options, correct, ord)
        ORDER BY t.ord`
    }

    return json({ questions })
  } catch (error) {
    return serverError("Generating quiz", error)
  }
}
