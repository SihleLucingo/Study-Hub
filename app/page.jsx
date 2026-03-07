"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Upload, ImageIcon, Youtube, Send, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button.jsx"
import { Input } from "@/components/ui/input.jsx"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.jsx"
import { Label } from "@/components/ui/label.jsx"

export default function HomePage() {
  const [query, setQuery] = useState("")
  const [isFileDialogOpen, setIsFileDialogOpen] = useState(false)
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false)
  const [isYouTubeDialogOpen, setIsYouTubeDialogOpen] = useState(false)
  const [youtubeUrl, setYoutubeUrl] = useState("")
  const [selectedFile, setSelectedFile] = useState(null)
  const [userName, setUserName] = useState("")
  const [isMounted, setIsMounted] = useState(false)
  const fileInputRef = useRef(null)
  const imageInputRef = useRef(null)
  const router = useRouter()

  // Handle client-side only code
  useEffect(() => {
    setIsMounted(true)
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      try {
        const user = JSON.parse(currentUser)
        const firstName = user.fullName?.split(" ")[0] || "there"
        setUserName(firstName)
      } catch (error) {
        console.error("Error parsing user data:", error)
        setUserName("there")
      }
    }
  }, [])

  const handleFileUpload = async () => {
    if (selectedFile) {
      const fileType = selectedFile.type
      const isPDF = fileType === 'application/pdf'
      
      if (isPDF) {
        // Handle PDF files
        const reader = new FileReader()
        reader.onload = async (e) => {
          const arrayBuffer = e.target.result
          const base64 = btoa(
            new Uint8Array(arrayBuffer)
              .reduce((data, byte) => data + String.fromCharCode(byte), '')
          )
          
          try {
            const currentUser = localStorage.getItem("currentUser")
            const userId = currentUser ? JSON.parse(currentUser).id : 1
            
            const response = await fetch("/api/documents", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                user_id: userId,
                title: selectedFile.name,
                content: base64,
                type: "pdf"
              })
            })
            
            const data = await response.json()
            const documentId = data.document_id
            
            const documentData = {
              id: documentId,
              title: selectedFile.name,
              type: "pdf",
              content: base64,
              fileName: selectedFile.name,
              uploadDate: new Date().toISOString(),
            }
            localStorage.setItem(`document_${documentId}`, JSON.stringify(documentData))
            
            console.log("PDF uploaded:", selectedFile.name)
            setIsFileDialogOpen(false)
            setSelectedFile(null)
            router.push(`/documents/${documentId}`)
          } catch (error) {
            console.error("Error uploading PDF:", error)
            alert("Failed to upload PDF. Please try again.")
          }
        }
        reader.readAsArrayBuffer(selectedFile)
      } else {
        // Handle text files
        const reader = new FileReader()
        reader.onload = async (e) => {
          const content = e.target.result
          
          try {
            const currentUser = localStorage.getItem("currentUser")
            const userId = currentUser ? JSON.parse(currentUser).id : 1
            
            const response = await fetch("/api/documents", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                user_id: userId,
                title: selectedFile.name,
                content: content,
                type: "text"
              })
            })
            
            const data = await response.json()
            const documentId = data.document_id
            
            const documentData = {
              id: documentId,
              title: selectedFile.name,
              type: "text",
              content: content,
              fileName: selectedFile.name,
              uploadDate: new Date().toISOString(),
            }
            localStorage.setItem(`document_${documentId}`, JSON.stringify(documentData))
            
            console.log("File uploaded:", selectedFile.name)
            setIsFileDialogOpen(false)
            setSelectedFile(null)
            router.push(`/documents/${documentId}`)
          } catch (error) {
            console.error("Error uploading file:", error)
            alert("Failed to upload file. Please try again.")
          }
        }
        reader.readAsText(selectedFile)
      }
    }
  }

  const handleImageUpload = async () => {
    if (selectedFile) {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const imageData = e.target.result
        
        try {
          // Save to backend
          const currentUser = localStorage.getItem("currentUser")
          const userId = currentUser ? JSON.parse(currentUser).id : 1
          
          const response = await fetch("/api/documents", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              user_id: userId,
              title: selectedFile.name,
              content: imageData,
              type: "image"
            })
          })
          
          const data = await response.json()
          const documentId = data.document_id
          
          // Also save to localStorage for quick access
          const documentData = {
            id: documentId,
            title: selectedFile.name,
            type: "image",
            imageUrl: imageData,
            url: imageData,
            content: imageData,
            fileName: selectedFile.name,
            uploadDate: new Date().toISOString(),
          }
          localStorage.setItem(`document_${documentId}`, JSON.stringify(documentData))
          
          console.log("Image uploaded:", selectedFile.name)
          setIsImageDialogOpen(false)
          setSelectedFile(null)
          router.push(`/documents/${documentId}`)
        } catch (error) {
          console.error("Error uploading image:", error)
          alert("Failed to upload image. Please try again.")
        }
      }
      reader.readAsDataURL(selectedFile)
    }
  }

  const handleYouTubeSubmit = async () => {
    if (youtubeUrl) {
      // Extract video ID from URL
      let videoId = ""
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
        /youtube\.com\/embed\/([^&\n?#]+)/,
      ]
      
      for (const pattern of patterns) {
        const match = youtubeUrl.match(pattern)
        if (match) {
          videoId = match[1]
          break
        }
      }
      
      const embedUrl = videoId 
        ? `https://www.youtube.com/embed/${videoId}`
        : youtubeUrl
      
      try {
        // Save to backend
        const currentUser = localStorage.getItem("currentUser")
        const userId = currentUser ? JSON.parse(currentUser).id : 1
        
        const response = await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: userId,
            title: `YouTube Video - ${videoId || 'Video'}`,
            url: embedUrl,
            type: "youtube"
          })
        })
        
        const data = await response.json()
        const documentId = data.document_id
        
        // Also save to localStorage for quick access
        const documentData = {
          id: documentId,
          title: "YouTube Video",
          type: "youtube",
          videoUrl: embedUrl,
          url: embedUrl,
          originalUrl: youtubeUrl,
          uploadDate: new Date().toISOString(),
        }
        localStorage.setItem(`document_${documentId}`, JSON.stringify(documentData))
        
        console.log("Processing YouTube URL:", youtubeUrl)
        setIsYouTubeDialogOpen(false)
        setYoutubeUrl("")
        router.push(`/documents/${documentId}`)
      } catch (error) {
        console.error("Error saving YouTube video:", error)
        alert("Failed to save YouTube video. Please try again.")
      }
    }
  }

  const handleQuerySubmit = () => {
    if (query.trim()) {
      // Navigate to new chat with the query
      const chatId = `chat-${Date.now()}`
      // Store the initial query in sessionStorage
      sessionStorage.setItem('initialQuery', query)
      router.push(`/chat/${chatId}`)
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="flex items-center justify-end border-b border-border px-8 py-6">
        <div className="text-sm text-muted-foreground">
          {isMounted && userName && (
            <span>
              Hi {userName} 👋
            </span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 items-center justify-center px-8">
        <div className="w-full max-w-4xl space-y-8">
          {/* Hero Text */}
          <h1 className="text-center text-5xl font-normal leading-tight text-balance">
            What  do you want to <span className="font-semibold">Study</span> today?
          </h1>

          {/* Search Input */}
          <div className="relative">
            <Input
              type="text"
              placeholder="Ask anything..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleQuerySubmit()}
              className="h-16 rounded-3xl border-border bg-card pr-16 text-lg shadow-sm"
            />
            <Button
              size="icon"
              onClick={handleQuerySubmit}
              className="absolute right-2 top-2 h-12 w-12 rounded-full bg-muted hover:bg-muted/80"
            >
              <Send className="h-5 w-5 text-muted-foreground" />
            </Button>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="outline"
              size="lg"
              onClick={() => setIsFileDialogOpen(true)}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Upload className="mr-2 h-5 w-5" />
              Upload files
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setIsImageDialogOpen(true)}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <ImageIcon className="mr-2 h-5 w-5" />
              Upload images
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setIsYouTubeDialogOpen(true)}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Youtube className="mr-2 h-5 w-5" />
              Study from YouTube
            </Button>
          </div>

          {/* Practice Tests CTA */}
          <div className="flex justify-center pt-8">
            
          </div>
        </div>
      </div>

      {/* File Upload Dialog */}
      <Dialog open={isFileDialogOpen} onOpenChange={setIsFileDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload File</DialogTitle>
            <DialogDescription>Upload a document to study with AI assistance.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="file">Select File</Label>
              <input
                ref={fileInputRef}
                id="file"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="cursor-pointer"
              />
              {selectedFile && <p className="text-sm text-muted-foreground">Selected: {selectedFile.name}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleFileUpload} disabled={!selectedFile}>
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Image Upload Dialog */}
      <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Image</DialogTitle>
            <DialogDescription>Upload an image to analyze or extract text from.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="image">Select Image</Label>
              <input
                ref={imageInputRef}
                id="image"
                type="file"
                accept="image/*"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="cursor-pointer"
              />
              {selectedFile && <p className="text-sm text-muted-foreground">Selected: {selectedFile.name}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleImageUpload} disabled={!selectedFile}>
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* YouTube Dialog */}
      <Dialog open={isYouTubeDialogOpen} onOpenChange={setIsYouTubeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Study from YouTube</DialogTitle>
            <DialogDescription>Enter a YouTube URL to create study materials from the video.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="youtube-url">YouTube URL</Label>
              <Input
                id="youtube-url"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleYouTubeSubmit} disabled={!youtubeUrl}>
              Process Video
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
