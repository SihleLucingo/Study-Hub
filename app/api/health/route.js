import { MODEL, gatewayAuthConfigured } from "@/lib/ai"
import { getSql } from "@/lib/db"
import { json } from "@/lib/http"

export const dynamic = "force-dynamic"

// Reports database reachability and AI configuration without calling a model.
export async function GET() {
  let database = "connected"
  try {
    await getSql()`SELECT 1`
  } catch (error) {
    console.error("[api] health database:", error)
    database = process.env.DATABASE_URL ? "unreachable" : "not configured"
  }

  const ai = gatewayAuthConfigured() ? "configured" : "not configured"
  const healthy = database === "connected" && ai === "configured"

  return json(
    {
      status: healthy ? "healthy" : "unhealthy",
      database,
      ai: { provider: "Vercel AI Gateway", model: MODEL, auth: ai },
      timestamp: new Date().toISOString(),
    },
    healthy ? 200 : 503,
  )
}
