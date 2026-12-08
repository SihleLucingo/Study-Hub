import { streamText } from "ai"
import { MODEL } from "@/lib/ai"
import { badRequest, readJson } from "@/lib/http"

export const maxDuration = 60

const INSTRUCTIONS =
  "You are a helpful AI assistant for Study Hub, an AI-powered learning platform. Help users understand their documents, answer questions, and provide study assistance. Be friendly, concise, and educational."

// Streams plain text lines in the form `0:"chunk"\n`, which the chat pages parse.
export async function POST(request) {
  const body = await readJson(request)
  const messages = body?.messages
  if (!Array.isArray(messages) || messages.length === 0) {
    return badRequest("Invalid request body")
  }

  const modelMessages = messages
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map(({ role, content }) => ({ role, content }))

  if (modelMessages.length === 0) {
    return badRequest("No message text to send")
  }

  let streamError = null
  const result = streamText({
    model: MODEL,
    instructions: INSTRUCTIONS,
    messages: modelMessages,
    onError({ error }) {
      streamError = error
      console.error("[api] chat stream:", error)
    },
  })

  const encoder = new TextEncoder()
  const line = (text) => encoder.encode(`0:${JSON.stringify(text)}\n`)

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of result.textStream) {
          controller.enqueue(line(chunk))
        }
      } catch (error) {
        streamError = streamError || error
      }
      if (streamError) {
        controller.enqueue(line("Sorry, the AI service could not answer just now. Please try again."))
      }
      controller.close()
    },
  })

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  })
}
