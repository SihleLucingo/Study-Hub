import { getSql } from "@/lib/db"
import { badRequest, json, readJson, serverError } from "@/lib/http"

export async function GET(request) {
  const userId = new URL(request.url).searchParams.get("user_id")
  if (!userId) return badRequest("user_id is required")

  try {
    const timetables = await getSql()`
      SELECT t.*,
             COALESCE(
               (SELECT json_agg(s ORDER BY s.id) FROM timetable_sessions s WHERE s.timetable_id = t.id),
               '[]'::json
             ) AS sessions
      FROM timetables t
      WHERE t.user_id = ${userId}
      ORDER BY t.updated_at DESC`
    return json({ timetables })
  } catch (error) {
    return serverError("Loading timetables", error)
  }
}

export async function POST(request) {
  const body = await readJson(request)
  const userId = body?.user_id != null ? String(body.user_id) : ""
  if (!userId) return badRequest("user_id is required")

  const title = (typeof body.title === "string" && body.title.trim()) || "My Timetable"
  const sessions = (Array.isArray(body.sessions) ? body.sessions : []).filter(
    (s) => s && typeof s.day === "string" && typeof s.time === "string" && typeof s.subject === "string",
  )

  try {
    const [row] = await getSql()`
      WITH tt AS (
        INSERT INTO timetables (user_id, title) VALUES (${userId}, ${title}) RETURNING id
      ),
      ins AS (
        INSERT INTO timetable_sessions (timetable_id, day, time, subject, topic, duration)
        SELECT tt.id, s.day, s.time, s.subject, s.topic, s.duration
        FROM tt,
             unnest(${sessions.map((s) => s.day)}::text[],
                    ${sessions.map((s) => s.time)}::text[],
                    ${sessions.map((s) => s.subject)}::text[],
                    ${sessions.map((s) => s.topic ?? null)}::text[],
                    ${sessions.map((s) => (Number.isInteger(s.duration) ? s.duration : null))}::int[])
               WITH ORDINALITY AS s(day, time, subject, topic, duration, ord)
        ORDER BY s.ord
      )
      SELECT id FROM tt`
    return json({ success: true, timetable_id: row.id })
  } catch (error) {
    return serverError("Creating timetable", error)
  }
}
