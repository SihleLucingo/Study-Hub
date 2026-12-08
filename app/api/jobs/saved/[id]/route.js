import { getSql, toDbId } from "@/lib/db"
import { badRequest, json, serverError } from "@/lib/http"

export async function DELETE(request, { params }) {
  const id = toDbId((await params).id)
  const userId = new URL(request.url).searchParams.get("user_id")
  if (!userId) return badRequest("user_id is required")
  if (!id) return json({ success: true })

  try {
    await getSql()`DELETE FROM saved_jobs WHERE id = ${id} AND user_id = ${userId}`
    return json({ success: true })
  } catch (error) {
    return serverError("Deleting saved job", error)
  }
}
