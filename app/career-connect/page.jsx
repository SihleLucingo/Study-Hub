"use client"

import { useState } from "react"
import { Search, MapPin, Briefcase, Building2, User } from "lucide-react"
import { Button } from "@/components/ui/button.jsx"
import { Input } from "@/components/ui/input.jsx"

export default function CareerConnectPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [location, setLocation] = useState("")

  const handleSearch = () => {
    window.location.href = `/career-connect/jobs?q=${searchQuery}&location=${location}`
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b border-border bg-background px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div>
              <h1 className="text-xl font-semibold">Career Connect</h1>
              <p className="text-sm text-muted-foreground">For Students</p>
            </div>
          </div>
          <nav className="flex items-center gap-6">
            <a href="/career-connect/jobs" className="flex items-center gap-2 text-sm font-medium text-primary">
              <Briefcase className="h-4 w-4" />
              Jobs
            </a>
            <a
              href="/career-connect/companies"
              className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary"
            >
              <Building2 className="h-4 w-4" />
              Companies
            </a>
            <button className="relative">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                1
              </span>
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 bg-gradient-to-b from-background to-muted/20">
        <div className="mx-auto max-w-6xl px-8 py-20">
          <div className="text-center">
            <h1 className="mb-4 text-5xl font-bold tracking-tight">Find Your Next Great Opportunity</h1>
            <p className="mb-12 text-xl text-muted-foreground">
              Discover WIL, internships, graduate programs, and entry-level opportunities
            </p>

            {/* Search Form */}
            <div className="mx-auto max-w-4xl rounded-2xl bg-background p-8 shadow-lg">
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search jobs, companies, or keywords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-14 pl-12 text-base"
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="h-14 pl-12 text-base"
                  />
                </div>
                <Button onClick={handleSearch} size="lg" className="h-14 w-full text-base font-semibold">
                  Search Jobs
                </Button>
              </div>
            </div>

            {/* Job Categories */}
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              <a
                href="/career-connect/jobs"
                className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-md transition-transform hover:scale-105"
              >
                <Briefcase className="h-4 w-4" />
                All Jobs
                <span className="ml-1 rounded-full bg-primary-foreground/20 px-2 py-0.5 text-xs">1247</span>
              </a>
              <a
                href="/career-connect/jobs?type=internship"
                className="flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-medium shadow-md transition-transform hover:scale-105"
              >
                Internships
                <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs">342</span>
              </a>
              <a
                href="/career-connect/jobs?type=entry-level"
                className="flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-medium shadow-md transition-transform hover:scale-105"
              >
                <User className="h-4 w-4" />
                Entry Level
                <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs">589</span>
              </a>
              <a
                href="/career-connect/jobs?type=graduate"
                className="flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-medium shadow-md transition-transform hover:scale-105"
              >
                Graduate Programs
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
