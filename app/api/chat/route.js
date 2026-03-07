export const maxDuration = 30

const FLASK_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function POST(req) {
  try {
    const { messages } = await req.json()

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Invalid request body" }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Forward request to Flask backend
    const response = await fetch(`${FLASK_API_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[v0] Backend error:', errorText)
      return new Response(JSON.stringify({ 
        error: `Backend error: ${response.status} - ${errorText || 'Unknown error'}` 
      }), { 
        status: response.status,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Return the streaming response from Flask
    return new Response(response.body, {
      headers: {
        'Content-Type': 'text/plain',
        'Transfer-Encoding': 'chunked',
      },
    })
  } catch (error) {
    console.error("[v0] Chat API error:", error)
    const errorMessage = error.message.includes('ECONNREFUSED') 
      ? 'Cannot connect to backend server. Please ensure the Flask backend is running on port 5000.'
      : error.message || 'Internal server error'
    
    return new Response(JSON.stringify({ error: errorMessage }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
