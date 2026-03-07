"use client"

import { useState, useEffect } from "react"
import { Plus, MoreVertical, FileText, PlaySquare, FolderIcon, Loader2, Image as ImageIcon, FileType, Upload } from "lucide-react"
import { Button } from "@/components/ui/button.jsx"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.jsx"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.jsx"
import { Input } from "@/components/ui/input.jsx"
import { Label } from "@/components/ui/label.jsx"
import Link from "next/link"

export default function LibraryPage() {
  const [documents, setDocuments] = useState([])
  const [folders, setFolders] = useState([])
  const [newFolderName, setNewFolderName] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [userName, setUserName] = useState("")
  const [isMounted, setIsMounted] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState(null)
  const [uploadTitle, setUploadTitle] = useState("")

  // Handle client-side only code
  useEffect(() => {
    setIsMounted(true)
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      try {
        const user = JSON.parse(currentUser)
        const firstName = user.fullName?.split(" ")[0] || "there"
        setUserName(firstName)
        // Fetch user documents
        fetchDocuments(user.id)
      } catch (error) {
        console.error("Error parsing user data:", error)
        setUserName("there")
        setIsLoading(false)
      }
    } else {
      setIsLoading(false)
    }
  }, [])

  const fetchDocuments = async (userId) => {
    try {
      const response = await fetch(`/api/documents?user_id=${userId}`)
      
      // Check if response is JSON
      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        console.warn("Backend returned non-JSON response, using fallback data")
        setDocuments([])
        setIsLoading(false)
        return
      }
      
      if (!response.ok) {
        console.warn("Backend returned error, using fallback data")
        setDocuments([])
        setIsLoading(false)
        return
      }
      
      const data = await response.json()
      
      // Format documents for display
      const formattedDocs = data.documents.map(doc => ({
        id: doc.id.toString(),
        name: doc.title,
        type: doc.type === "youtube" ? "video" : doc.type === "pdf" ? "pdf" : doc.type === "image" ? "image" : "document",
        folder: "No Folder",
        date: new Date(doc.created_at).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        }),
      }))
      
      setDocuments(formattedDocs)
    } catch (error) {
      console.error("Error fetching documents:", error)
      console.warn("Using fallback data. Make sure the Flask backend is running.")
      // Fallback to empty documents
      setDocuments([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      setFolders([...folders, newFolderName])
      setNewFolderName("")
      setIsDialogOpen(false)
    }
  }

  const handleDeleteDocument = async (id) => {
    try {
      const currentUser = localStorage.getItem("currentUser")
      const userId = currentUser ? JSON.parse(currentUser).id : 1
      
      await fetch(`/api/documents/${id}?user_id=${userId}`, {
        method: "DELETE"
      })
      
      setDocuments(documents.filter((doc) => doc.id !== id))
      
      // Also remove from localStorage
      localStorage.removeItem(`document_${id}`)
    } catch (error) {
      console.error("Error deleting document:", error)
      alert("Failed to delete document")
    }
  }

  const handleFileUpload = async () => {
    if (!uploadFile || !uploadTitle) {
      alert("Please provide a title and select a file")
      return
    }

    try {
      const currentUser = localStorage.getItem("currentUser")
      const userId = currentUser ? JSON.parse(currentUser).id : 1
      
      // Determine file type
      let fileType = "document"
      if (uploadFile.type.includes("pdf")) {
        fileType = "pdf"
      } else if (uploadFile.type.includes("image")) {
        fileType = "image"
      } else if (uploadFile.type.includes("video")) {
        fileType = "video"
      }

      // Create document in database
      const response = await fetch("/api/documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          title: uploadTitle,
          type: fileType,
          content: "", // For file uploads, content is empty
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Refresh documents list
        fetchDocuments(userId)
        // Reset upload form
        setUploadFile(null)
        setUploadTitle("")
        setIsUploadDialogOpen(false)
      } else {
        alert("Failed to upload document")
      }
    } catch (error) {
      console.error("Error uploading document:", error)
      alert("Failed to upload document")
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border px-8 py-6">
        <div className="text-sm text-muted-foreground">
          {isMounted && userName && (
            <span>
              Hi {userName} 👋
            </span>
          )}
        </div>
        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Upload className="mr-2 h-4 w-4" />
              Upload Document
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Document</DialogTitle>
              <DialogDescription>
                Upload a new document to your library
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="document-title">Document Title</Label>
                <Input
                  id="document-title"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="Enter document title"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="document-file">File</Label>
                <Input
                  id="document-file"
                  type="file"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleFileUpload}>Upload</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-auto px-8 py-12">
        <div className="mx-auto max-w-6xl space-y-12">
          {/* Folders Section */}
          <div>
            <div className="mb-6 flex items-center gap-3">
              <h2 className="text-3xl font-normal text-muted-foreground">Your folders</h2>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                    <Plus className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Folder</DialogTitle>
                    <DialogDescription>Enter a name for your new folder.</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="folder-name">Folder Name</Label>
                      <Input
                        id="folder-name"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        placeholder="Enter folder name"
                        onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleCreateFolder}>Create Folder</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {folders.length === 0 ? (
              <p className="text-center text-muted-foreground">No folders yet. Create one to get started.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {folders.map((folder) => (
                  <div
                    key={folder}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-accent cursor-pointer"
                  >
                    <FolderIcon className="h-6 w-6 text-muted-foreground" />
                    <span className="font-medium">{folder}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Library Section */}
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-3xl font-normal text-muted-foreground">Your library</h2>
              <Button variant="ghost" onClick={() => {
                const currentUser = localStorage.getItem("currentUser")
                if (currentUser) {
                  const user = JSON.parse(currentUser)
                  fetchDocuments(user.id)
                }
              }}>
                See All
              </Button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {/* Table Header */}
              <div className="grid grid-cols-[1fr,200px,200px,50px] gap-4 border-b border-border bg-muted/30 px-6 py-4 text-sm font-medium text-muted-foreground">
                <div>Name</div>
                <div>Folder</div>
                <div>Date</div>
                <div></div>
              </div>

              {/* Table Body */}
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : documents.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <p>No documents yet. Upload some files to get started!</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="grid grid-cols-[1fr,200px,200px,50px] gap-4 px-6 py-4 transition-colors hover:bg-accent/50"
                    >
                      <Link href={`/documents/${doc.id}`} className="flex items-center gap-3 cursor-pointer">
                        {doc.type === "video" ? (
                          <PlaySquare className="h-5 w-5 text-muted-foreground" />
                        ) : doc.type === "image" ? (
                          <ImageIcon className="h-5 w-5 text-muted-foreground" />
                        ) : doc.type === "pdf" ? (
                          <FileType className="h-5 w-5 text-destructive" />
                        ) : (
                          <FileText className="h-5 w-5 text-muted-foreground" />
                        )}
                        <span className="font-medium hover:text-primary">{doc.name}</span>
                      </Link>
                      <div className="flex items-center text-muted-foreground">{doc.folder}</div>
                      <div className="flex items-center text-muted-foreground">{doc.date}</div>
                      <div className="flex items-center justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/documents/${doc.id}`}>Open</Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>Move to folder</DropdownMenuItem>
                            <DropdownMenuItem>Rename</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteDocument(doc.id)}>
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}