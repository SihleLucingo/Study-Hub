"use client"

import { useState } from "react"
import { Search, MapPin, Briefcase, Building2, Clock, Coins } from "lucide-react"
import { Button } from "@/components/ui/button.jsx"
import { Input } from "@/components/ui/input.jsx"

export default function CareerConnectJobsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [location, setLocation] = useState("Cape Town")

  // Sample internships around Cape Town with ZAR currency
  const internships = [
    {
      id: 1,
      title: "Software Development Intern",
      company: "TechCape Solutions",
      location: "Cape Town, Western Cape",
      salary: "R8,000 - R12,000 per month",
      type: "Internship",
      posted: "2 days ago",
      description: "Join our development team to work on cutting-edge web applications. Perfect opportunity for Computer Science students.",
      requirements: ["JavaScript", "React", "HTML/CSS", "University student in IT field"]
    },
    {
      id: 2,
      title: "Marketing Intern",
      company: "Ocean View Marketing Agency",
      location: "Cape Town, Western Cape",
      salary: "R7,500 - R10,000 per month",
      type: "Internship",
      posted: "1 week ago",
      description: "Assist with digital marketing campaigns, social media management, and market research for local clients.",
      requirements: ["Marketing/Communications degree", "Social media savvy", "Creative thinking", "Excellent writing skills"]
    },
    {
      id: 3,
      title: "Data Analysis Intern",
      company: "Cape Analytics Group",
      location: "Cape Town, Western Cape",
      salary: "R9,000 - R13,000 per month",
      type: "Internship",
      posted: "3 days ago",
      description: "Work with large datasets to provide insights for business clients. Great opportunity for Statistics or Data Science students.",
      requirements: ["Statistics/Data Science background", "Python/R skills", "SQL knowledge", "Analytical mindset"]
    }
  ]

  const handleSearch = () => {
    // In a real app, this would filter the jobs
    console.log("Searching for:", searchQuery, "in", location)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="border-b border-border bg-background px-8 py-4">
        <h1 className="text-2xl font-semibold">Available Jobs</h1>
        <p className="text-sm text-muted-foreground">Browse all available job opportunities</p>
      </header>

      {/* Search Section */}
      <div className="border-b border-border bg-muted/20 p-8">
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Job title or keyword"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch}>Search Jobs</Button>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="flex-1 overflow-auto p-8">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Internships in Cape Town</h2>
            <p className="text-sm text-muted-foreground">{internships.length} opportunities</p>
          </div>

          {internships.map((job) => (
            <div key={job.id} className="rounded-xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold">{job.title}</h3>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {job.type}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Building2 className="h-4 w-4" />
                      {job.company}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {job.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Coins className="h-4 w-4" />
                      {job.salary}
                    </div>
                  </div>
                  <p className="mt-3 text-muted-foreground">{job.description}</p>
                  <div className="mt-3">
                    <p className="text-sm font-medium">Requirements:</p>
                    <ul className="mt-1 flex flex-wrap gap-2">
                      {job.requirements.map((req, idx) => (
                        <li key={idx} className="rounded bg-muted px-2 py-1 text-xs">
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <span className="text-sm text-muted-foreground">{job.posted}</span>
                  <Button className="mt-4 sm:mt-0">Apply Now</Button>
                </div>
              </div>
            </div>
          ))}

          {internships.length === 0 && (
            <div className="text-center text-muted-foreground">
              <p>No internships found. Try adjusting your search criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}