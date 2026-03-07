"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function NewChatPage() {
  const router = useRouter()

  useEffect(() => {
    // Generate a new chat ID and redirect
    const chatId = `chat-${Date.now()}`
    router.push(`/chat/${chatId}`)
  }, [router])

  return (
    <div className="flex h-full items-center justify-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        <p className="text-muted-foreground">Starting new chat...</p>
      </div>
    </div>
  )
}
