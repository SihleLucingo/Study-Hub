import { generateText, Output } from "ai"
import { z } from "zod"
import { MODEL } from "@/lib/ai"
import { json, readJson, serverError } from "@/lib/http"

export const maxDuration = 60

const schema = z.object({
  timetable: z.array(
    z.object({
      day: z.string(),
      sessions: z.array(
        z.object({
          time: z.string().describe('For example "9:00 AM - 10:30 AM"'),
          subject: z.string(),
          topic: z.string(),
          duration: z.number().int().describe("Minutes"),
        }),
      ),
    }),
  ),
  tips: z.array(z.string()),
})

export async function POST(request) {
  try {
    const body = (await readJson(request)) ?? {}
    const subjects = Array.isArray(body.subjects) ? body.subjects.filter((s) => typeof s === "string") : []
    const hoursPerDay = Number(body.hoursPerDay) || 4
    const days = Number(body.days) || 7

    const prompt = `Create a study timetable with the following parameters:
- Subjects: ${subjects.length ? subjects.join(", ") : "General studies"}
- Hours per day: ${hoursPerDay}
- Number of days: ${days}
- Preferences: ${body.preferences || "Balanced distribution"}`

    const { output } = await generateText({
      model: MODEL,
      instructions: "You are a helpful study assistant that creates personalized study timetables.",
      prompt,
      output: Output.object({ schema }),
    })

    return json(output)
  } catch (error) {
    return serverError("Generating timetable", error)
  }
}
