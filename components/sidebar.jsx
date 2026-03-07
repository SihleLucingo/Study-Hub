"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageSquare, HelpCircle, BookOpen, FolderOpen, PlaySquare, Calendar, Briefcase, LogOut } from "lucide-react"
import { cn } from "@/lib/utils.js"
import { ThemeToggle } from "./theme-toggle.jsx"
import { useState, useEffect } from "react"
import { Button } from "./ui/button.jsx"

const navigation = [
  { name: "New Chat", href: "/chat/new", icon: MessageSquare },
  { name: "How to use Study Hub", href: "/how-to-use", icon: HelpCircle },
  { name: "Timetable Generator", href: "/timetable", icon: Calendar },
  { name: "Practice Tests", href: "/practice-tests", icon: BookOpen },
  { name: "Career Connect", href: "/career-connect", icon: Briefcase },
]

const recentItems = [
  { name: "How to use Study Hub", href: "/documents/how-to-use", icon: PlaySquare, type: "video" },
  { name: "NETWORKS NOTES.pdf", href: "/documents/networks-notes", icon: FolderOpen, type: "document" },
]

export function Sidebar() {
  const pathname = usePathname()
  const [isHovered, setIsHovered] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        console.error("[v0] Failed to parse user data:", error)
      }
    }
  }, [])

  const isHomePage = pathname === "/"
  const isMinimized = !isHomePage && !isHovered

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    localStorage.removeItem("users")
    setUser(null)
    window.location.href = "/login"
  }

  return (
    <div
      className={cn(
        "flex h-screen flex-col border-r border-border bg-sidebar py-8 transition-all duration-300 ease-in-out",
        isMinimized ? "w-20 px-3" : "w-80 px-6",
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Logo */}
      <div className="mb-12 flex items-center justify-between overflow-hidden">
        {isMinimized ? (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">
            SH
          </div>
        ) : (
          <h1 className="font-serif text-4xl font-normal tracking-tight text-sidebar-foreground transition-all duration-300 whitespace-nowrap">
            Study Hub
          </h1>
        )}
        <div className={cn("transition-all duration-300", isMinimized ? "opacity-0 w-0" : "opacity-100 w-auto")}>
          <ThemeToggle />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center rounded-xl py-3 text-sm font-medium transition-colors relative",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50",
                isMinimized ? "justify-center px-0" : "px-4 gap-3",
              )}
              title={isMinimized ? item.name : undefined}
            >
              <div className={cn("flex items-center justify-center", isMinimized ? "w-full" : "w-5")}>
                <Icon className="h-5 w-5 flex-shrink-0" />
              </div>
              <span
                className={cn(
                  "transition-all duration-300 whitespace-nowrap",
                  isMinimized ? "opacity-0 w-0 absolute" : "opacity-100 w-auto",
                )}
              >
                {item.name}
              </span>
            </Link>
          )
        })}

        {/* Your Library Section */}
        <div
          className={cn(
            "pt-8 transition-all duration-300",
            isMinimized ? "opacity-0 h-0 overflow-hidden pointer-events-none" : "opacity-100 h-auto",
          )}
        >
          <h2 className="mb-4 px-4 text-sm font-medium text-muted-foreground">Your Library</h2>
          <Link
            href="/library"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/50"
          >
            See all &gt;
          </Link>
        </div>

        {/* Recents Section */}
        <div
          className={cn(
            "pt-8 transition-all duration-300",
            isMinimized ? "opacity-0 h-0 overflow-hidden pointer-events-none" : "opacity-100 h-auto",
          )}
        >
          <h2 className="mb-4 px-4 text-sm font-medium text-muted-foreground">Recents</h2>
          <div className="space-y-1">
            {recentItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/50"
                >
                  <Icon className="h-5 w-5" />
                  <span className="truncate">{item.name}</span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* User Section */}
        <div
          className={cn(
            "mt-auto pt-8 transition-all duration-300",
            isMinimized ? "opacity-0 h-0 overflow-hidden pointer-events-none" : "opacity-100 h-auto",
          )}
        >
          {user ? (
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent px-4 py-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                  {user.fullName?.charAt(0) || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">{user.fullName || "User"}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent/50"
                suppressHydrationWarning
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Link href="/login">
                <Button variant="outline" size="sm" className="w-full bg-transparent" suppressHydrationWarning>
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="w-full" suppressHydrationWarning>
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  )
}
