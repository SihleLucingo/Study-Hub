import { getSql } from "@/lib/db"
import { badRequest, json, readJson, serverError } from "@/lib/http"

export async function GET(request) {
  const userId = new URL(request.url).searchParams.get("user_id")
  if (!userId) return badRequest("user_id is required")

  try {
    const jobs = await getSql()`SELECT * FROM saved_jobs WHERE user_id = ${userId} ORDER BY saved_at DESC`
    return json({ jobs })
  } catch (error) {
    return serverError("Loading saved jobs", error)
  }
}

export async function POST(request) {
  const body = await readJson(request)
  const userId = body?.user_id != null ? String(body.user_id) : ""
  if (!userId || !body.job_title || !body.company) {
    return badRequest("user_id, job_title and company are required")
  }

  try {
    const [row] = await getSql()`
      INSERT INTO saved_jobs (user_id, job_title, company, location, job_type, description, url)
      VALUES (${userId}, ${body.job_title}, ${body.company}, ${body.location ?? ""}, ${body.job_type ?? ""},
              ${body.description ?? ""}, ${body.url ?? ""})
      RETURNING id`
    return json({ success: true, job_id: row.id })
  } catch (error) {
    return serverError("Saving job", error)
  }
}
