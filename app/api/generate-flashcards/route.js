import { NextResponse } from "next/server"

const FLASK_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function POST(req) {
  try {
    const { documentId, documentTitle, documentContent } = await req.json()

    const response = await fetch(`${FLASK_API_URL}/generate-flashcards`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        documentId,
        documentTitle,
        documentContent,
      }),
    })

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error generating flashcards:", error)
    return NextResponse.json({ error: "Failed to generate flashcards" }, { status: 500 })
  }
}
