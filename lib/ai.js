import "server-only"

// Models run through Vercel AI Gateway. On Vercel the gateway authenticates with
// the project's OIDC token; locally it uses VERCEL_OIDC_TOKEN from
// `vercel env pull` or an AI_GATEWAY_API_KEY.
export const MODEL = process.env.AI_MODEL || "google/gemini-2.5-flash"

export function gatewayAuthConfigured() {
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || process.env.VERCEL)
}

// Keeps prompts inside a sensible size; long PDFs arrive as base64 text.
export function clip(text, max) {
  if (typeof text !== "string") return ""
  return text.length > max ? text.slice(0, max) : text
}
