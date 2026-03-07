"use client"

import { useState, useEffect, useRef, use } from "react"
import dynamic from "next/dynamic"
import {
  MoreVertical,
  Send,
  FileText,
  MessageSquare,
  CreditCard,
  HelpCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button.jsx"
import { Input } from "@/components/ui/input.jsx"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.jsx"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group.jsx"
import { Label } from "@/components/ui/label.jsx"

// Dynamically import PDFViewer to avoid SSR issues
const PDFViewer = dynamic(() => import('@/components/pdf-viewer.jsx'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )
})

export default function DocumentPage({ params }) {
  // Unwrap params Promise for Next.js 15
  const unwrappedParams = use(params)
  const documentId = unwrappedParams.id
  
  const [activeTab, setActiveTab] = useState("chat")
  const [summary, setSummary] = useState("")
  const [flashcards, setFlashcards] = useState([])
  const [quiz, setQuiz] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentFlashcard, setCurrentFlashcard] = useState(0)
  const [showFlashcardAnswer, setShowFlashcardAnswer] = useState(false)
  const [currentQuizQuestion, setCurrentQuizQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [quizScore, setQuizScore] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(true)
  const [document, setDocument] = useState(null)
  const [isMounted, setIsMounted] = useState(false)

  const [messages, setMessages] = useState([
    {
      id: "1",
      role: "assistant",
      content: "Hi there 😊\n\nI'm reading your document. Hang on tight!",
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Load document from localStorage or backend
  useEffect(() => {
    setIsMounted(true)
    loadDocument()
  }, [documentId])

  const loadDocument = async () => {
    // First try localStorage
    const uploadedDoc = localStorage.getItem(`document_${documentId}`)
    if (uploadedDoc) {
      try {
        setDocument(JSON.parse(uploadedDoc))
        return
      } catch (error) {
        console.error("Error loading document from localStorage:", error)
      }
    }
    
    // If not in localStorage, try to fetch from backend
    try {
      const response = await fetch(`/api/documents/${documentId}`)
      
      // Check if response is JSON
      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        console.warn("Backend returned non-JSON response")
        setDocument({
          id: documentId,
          title: "Document Not Available",
          type: "text",
          content: "Backend server is not responding. Please make sure the Flask backend is running (run START.bat).",
          uploadDate: new Date().toISOString(),
        })
        return
      }
      
      if (response.ok) {
        const data = await response.json()
        const doc = data.document
        
        // Format document for display
        const formattedDoc = {
          id: doc.id,
          title: doc.title,
          type: doc.type,
          content: doc.content,
          url: doc.url,
          videoUrl: doc.url,
          imageUrl: doc.content,
          uploadDate: doc.created_at,
        }
        
        setDocument(formattedDoc)
        // Cache in localStorage for quick access
        localStorage.setItem(`document_${documentId}`, JSON.stringify(formattedDoc))
      } else {
        // Document not found
        setDocument({
          id: documentId,
          title: "Document Not Found",
          type: "text",
          content: "This document could not be found. It may have been deleted.",
          uploadDate: new Date().toISOString(),
        })
      }
    } catch (error) {
      console.error("Error loading document from backend:", error)
      // Set default document on error
      setDocument({
        id: documentId,
        title: "Error Loading Document",
        type: "text",
        content: "Failed to load document. Please make sure the Flask backend is running (run START.bat).",
        uploadDate: new Date().toISOString(),
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
        }),
      })

      if (!response.ok) throw new Error("Failed to get response")

      // Handle streaming response
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ""

      // Create a placeholder message
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "",
      }
      setMessages((prev) => [...prev, assistantMessage])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('0:')) {
            try {
              const content = JSON.parse(line.substring(2))
              assistantContent += content
              // Update the message content
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessage.id
                    ? { ...msg, content: assistantContent }
                    : msg
                )
              )
            } catch (e) {
              console.error('Error parsing chunk:', e)
            }
          }
        }
      }
    } catch (error) {
      console.error("Error sending message:", error)
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (document) {
      generateStudyMaterials()
    }
  }, [document])

  const generateStudyMaterials = async () => {
    if (!document) return
    
    setIsGenerating(true)
    setIsAnalyzing(true)

    const documentTitle = document.title || `Document ${documentId}`
    const documentContent = document.content || document.text || "Sample content for study materials generation"

    try {
      const summaryResponse = await fetch("/api/generate-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          documentId: documentId, 
          documentTitle: documentTitle,
          documentContent: documentContent 
        }),
      })
      const summaryData = await summaryResponse.json()
      setSummary(summaryData.summary || "Summary generation in progress...")

      const flashcardsResponse = await fetch("/api/generate-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          documentId: documentId, 
          documentTitle: documentTitle,
          documentContent: documentContent 
        }),
      })
      const flashcardsData = await flashcardsResponse.json()
      setFlashcards(flashcardsData.flashcards || [])

      const quizResponse = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          documentId: documentId, 
          documentTitle: documentTitle,
          documentContent: documentContent 
        }),
      })
      const quizData = await quizResponse.json()
      setQuiz(quizData.questions || [])

      setIsAnalyzing(false)
    } catch (error) {
      console.error("Error generating study materials:", error)
      setSummary("Error generating summary. Please try again.")
      setIsAnalyzing(false)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleQuizSubmit = () => {
    if (selectedAnswer === null) return

    if (currentQuizQuestion < quiz.length - 1) {
      setCurrentQuizQuestion(currentQuizQuestion + 1)
      setSelectedAnswer(null)
    } else {
      const correctAnswers = quiz.filter((q, idx) => selectedAnswer === q.correctAnswer).length
      setQuizScore(Math.round((correctAnswers / quiz.length) * 100))
    }
  }

  // Don't render until mounted and document is loaded
  if (!isMounted || !document) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex h-full">
      {/* Main Content - Document Viewer */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-border px-8 py-6">
          <h1 className="text-xl font-medium text-foreground">{document.title}</h1>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </header>

        {/* Document Content */}
        <div className="flex-1 overflow-auto bg-accent/30 p-8">
          <div className="mx-auto max-w-4xl">
            {document.type === "pdf" ? (
              <div className="h-[calc(100vh-12rem)] overflow-hidden rounded-2xl bg-card shadow-lg">
                <PDFViewer 
                  file={`data:application/pdf;base64,${document.content}`}
                  fileName={document.title}
                />
              </div>
            ) : document.type === "youtube" || document.type === "video" ? (
              <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-lg">
                <iframe
                  src={document.videoUrl || document.url}
                  title={document.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : document.type === "image" ? (
              <div className="overflow-hidden rounded-2xl bg-card shadow-lg">
                <img
                  src={document.imageUrl || document.url || document.content}
                  alt={document.title}
                  className="w-full object-contain"
                />
              </div>
            ) : (
              <div className="rounded-2xl bg-card p-8 shadow-lg">
                <div className="prose prose-neutral max-w-none dark:prose-invert">
                  <h2>{document.title}</h2>
                  {document.content && (
                    <div className="whitespace-pre-wrap">{document.content}</div>
                  )}
                  {document.text && (
                    <div className="whitespace-pre-wrap">{document.text}</div>
                  )}
                  {!document.content && !document.text && (
                    <p className="text-muted-foreground">No content available for this document.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Sidebar - Tabs */}
      <div className="w-[480px] border-l border-border bg-card">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex h-full flex-col">
          <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0">
            <TabsTrigger
              value="summary"
              className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
            >
              <FileText className="h-4 w-4" />
              Summary
            </TabsTrigger>
            <TabsTrigger
              value="chat"
              className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
            >
              <MessageSquare className="h-4 w-4" />
              Chat
            </TabsTrigger>
            <TabsTrigger
              value="flashcards"
              className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
            >
              <CreditCard className="h-4 w-4" />
              Flashcards
            </TabsTrigger>
            <TabsTrigger
              value="quiz"
              className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
            >
              <HelpCircle className="h-4 w-4" />
              Quiz
            </TabsTrigger>
          </TabsList>

          {/* Summary Tab */}
          <TabsContent value="summary" className="flex-1 overflow-auto p-6">
            {isGenerating ? (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                  <p className="mt-4 text-sm text-muted-foreground">Generating summary...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Document Summary</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{summary}</p>
              </div>
            )}
          </TabsContent>

          {/* Chat Tab */}
          <TabsContent value="chat" className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-auto p-6">
              <div className="space-y-4">
                {isAnalyzing && messages.length === 1 ? (
                  <div className="flex justify-start">
                    <div className="max-w-[80%] rounded-2xl bg-accent px-4 py-3 text-accent-foreground">
                      <p className="text-sm">I'm reading your document. Hang on tight!</p>
                      <Loader2 className="mt-2 h-4 w-4 animate-spin" />
                    </div>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                          message.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-accent text-accent-foreground"
                        }`}
                      >
                        <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                      </div>
                    </div>
                  ))
                )}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="max-w-[80%] rounded-2xl bg-accent px-4 py-3 text-accent-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="border-t border-border p-6">
              <form onSubmit={handleSubmit} className="relative">
                <Input
                  type="text"
                  placeholder={isAnalyzing ? "Analyzing document..." : "Ask me anything about the document"}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isAnalyzing}
                  className="h-12 rounded-3xl border-border bg-background pr-12"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={isLoading || isAnalyzing}
                  className="absolute right-1 top-1 h-10 w-10 rounded-full bg-muted hover:bg-muted/80"
                >
                  <Send className="h-4 w-4 text-muted-foreground" />
                </Button>
              </form>
            </div>
          </TabsContent>

          {/* Flashcards Tab */}
          <TabsContent value="flashcards" className="flex-1 overflow-auto p-6">
            {isGenerating ? (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                  <p className="mt-4 text-sm text-muted-foreground">Generating flashcards...</p>
                </div>
              </div>
            ) : flashcards.length > 0 ? (
              <div className="flex h-full flex-col">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Flashcards</h3>
                  <span className="text-sm text-muted-foreground">
                    {currentFlashcard + 1} / {flashcards.length}
                  </span>
                </div>

                <Card
                  className="flex-1 cursor-pointer transition-all hover:shadow-md"
                  onClick={() => setShowFlashcardAnswer(!showFlashcardAnswer)}
                >
                  <CardContent className="flex h-full items-center justify-center p-8">
                    <div className="text-center">
                      <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">
                        {showFlashcardAnswer ? "Answer" : "Question"}
                      </p>
                      <p className="text-lg">
                        {showFlashcardAnswer
                          ? flashcards[currentFlashcard].answer
                          : flashcards[currentFlashcard].question}
                      </p>
                      <p className="mt-4 text-xs text-muted-foreground">Click to flip</p>
                    </div>
                  </CardContent>
                </Card>

                <div className="mt-4 flex justify-between">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCurrentFlashcard(Math.max(0, currentFlashcard - 1))
                      setShowFlashcardAnswer(false)
                    }}
                    disabled={currentFlashcard === 0}
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCurrentFlashcard(Math.min(flashcards.length - 1, currentFlashcard + 1))
                      setShowFlashcardAnswer(false)
                    }}
                    disabled={currentFlashcard === flashcards.length - 1}
                  >
                    Next
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-center text-muted-foreground">No flashcards available</p>
            )}
          </TabsContent>

          {/* Quiz Tab */}
          <TabsContent value="quiz" className="flex-1 overflow-auto p-6">
            {isGenerating ? (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                  <p className="mt-4 text-sm text-muted-foreground">Generating quiz...</p>
                </div>
              </div>
            ) : quizScore !== null ? (
              <div className="text-center">
                <h3 className="mb-4 text-2xl font-semibold">Quiz Complete!</h3>
                <div className="mb-6 text-6xl font-bold text-primary">{quizScore}%</div>
                <p className="mb-6 text-muted-foreground">
                  You got {Math.round((quizScore / 100) * quiz.length)} out of {quiz.length} questions correct
                </p>
                <Button
                  onClick={() => {
                    setQuizScore(null)
                    setCurrentQuizQuestion(0)
                    setSelectedAnswer(null)
                  }}
                >
                  Retake Quiz
                </Button>
              </div>
            ) : quiz.length > 0 ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Question {currentQuizQuestion + 1}</h3>
                  <span className="text-sm text-muted-foreground">
                    {currentQuizQuestion + 1} / {quiz.length}
                  </span>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{quiz[currentQuizQuestion].question}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup
                      value={selectedAnswer?.toString()}
                      onValueChange={(val) => setSelectedAnswer(Number.parseInt(val))}
                    >
                      {quiz[currentQuizQuestion].options.map((option, idx) => (
                        <div
                          key={idx}
                          className="flex items-center space-x-2 rounded-lg border border-border p-3 hover:bg-accent"
                        >
                          <RadioGroupItem value={idx.toString()} id={`option-${idx}`} />
                          <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </CardContent>
                </Card>

                <Button className="w-full" onClick={handleQuizSubmit} disabled={selectedAnswer === null}>
                  {currentQuizQuestion < quiz.length - 1 ? "Next Question" : "Submit Quiz"}
                </Button>
              </div>
            ) : (
              <p className="text-center text-muted-foreground">No quiz available</p>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
