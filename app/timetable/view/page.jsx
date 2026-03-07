"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button.jsx"
import { useRouter } from "next/navigation"

export default function TimetableViewPage() {
  const router = useRouter()
  const [timetableData, setTimetableData] = useState(null)
  const [generatedTimetable, setGeneratedTimetable] = useState(null)

  useEffect(() => {
    const data = localStorage.getItem("timetableData")
    if (data) {
      const parsedData = JSON.parse(data)
      setTimetableData(parsedData)
      // Generate the timetable when data is loaded
      generateTimetable(parsedData)
    }
  }, [])

  const generateTimetable = (data) => {
    if (!data) return

    const { studyDays, dailyHours, subjects, focusTime } = data
    const numDays = parseInt(studyDays)
    const hoursPerDay = parseInt(dailyHours)
    
    // Days of the week
    const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    const selectedDays = daysOfWeek.slice(0, numDays)
    
    // Time slots based on focus time
    let timeSlots = []
    if (focusTime === "morning") {
      for (let i = 0; i < hoursPerDay; i++) {
        const hour = 8 + i
        timeSlots.push(`${hour}:00 - ${hour + 1}:00`)
      }
    } else if (focusTime === "afternoon") {
      for (let i = 0; i < hoursPerDay; i++) {
        const hour = 13 + i
        timeSlots.push(`${hour}:00 - ${hour + 1}:00`)
      }
    } else if (focusTime === "evening") {
      for (let i = 0; i < hoursPerDay; i++) {
        const hour = 17 + i
        timeSlots.push(`${hour}:00 - ${hour + 1}:00`)
      }
    } else {
      // Default to morning times
      for (let i = 0; i < hoursPerDay; i++) {
        const hour = 8 + i
        timeSlots.push(`${hour}:00 - ${hour + 1}:00`)
      }
    }
    
    // Distribute subjects across days
    const timetable = {}
    let subjectIndex = 0
    
    selectedDays.forEach(day => {
      timetable[day] = []
      // Allocate time slots for this day
      timeSlots.forEach((slot, slotIndex) => {
        // Cycle through subjects
        const subject = subjects[subjectIndex % subjects.length]
        timetable[day].push({
          time: slot,
          subject: subject.name,
          difficulty: subject.difficulty
        })
        subjectIndex++
      })
    })
    
    setGeneratedTimetable({
      days: selectedDays,
      timetable: timetable,
      timeSlots: timeSlots
    })
  }

  if (!timetableData) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-muted-foreground">No timetable data available</p>
          <Button onClick={() => router.push("/timetable")}>Create Timetable</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-border px-8 py-6">
        <h1 className="text-2xl font-semibold">Your Generated Timetable</h1>
        <Button onClick={() => router.push("/timetable")} variant="outline">
          Edit Preferences
        </Button>
      </header>

      <div className="flex-1 overflow-auto px-8 py-12">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="rounded-2xl border border-border bg-card p-8">
            <h2 className="mb-6 text-xl font-semibold">Study Schedule</h2>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-lg bg-accent p-4">
                <p className="text-sm text-muted-foreground">Study Days</p>
                <p className="text-2xl font-bold">{timetableData.studyDays}</p>
              </div>
              <div className="rounded-lg bg-accent p-4">
                <p className="text-sm text-muted-foreground">Daily Hours</p>
                <p className="text-2xl font-bold">{timetableData.dailyHours}h</p>
              </div>
              <div className="rounded-lg bg-accent p-4">
                <p className="text-sm text-muted-foreground">Focus Time</p>
                <p className="text-2xl font-bold capitalize">{timetableData.focusTime}</p>
              </div>
            </div>
          </div>

          {/* Generated Timetable */}
          {generatedTimetable && (
            <div className="rounded-2xl border border-border bg-card p-8">
              <h2 className="mb-6 text-xl font-semibold">Your Weekly Timetable</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="border-b border-border p-3 text-left">Time</th>
                      {generatedTimetable.days.map(day => (
                        <th key={day} className="border-b border-border p-3 text-center">{day}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {generatedTimetable.timeSlots.map((slot, slotIndex) => (
                      <tr key={slotIndex}>
                        <td className="border-b border-border p-3 font-medium">{slot}</td>
                        {generatedTimetable.days.map(day => {
                          const session = generatedTimetable.timetable[day][slotIndex]
                          return (
                            <td key={`${day}-${slotIndex}`} className="border-b border-border p-3">
                              <div className={`rounded-lg p-3 text-center ${
                                session.difficulty === "Hard" 
                                  ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200" 
                                  : session.difficulty === "Medium" 
                                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200" 
                                    : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200"
                              }`}>
                                <div className="font-medium">{session.subject}</div>
                                <div className="text-xs opacity-75">{session.difficulty}</div>
                              </div>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card p-8">
            <h2 className="mb-6 text-xl font-semibold">Your Subjects</h2>
            <div className="space-y-3">
              {timetableData.subjects.map((subject, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg border border-border p-4">
                  <span className="font-medium">{subject.name}</span>
                  <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                    subject.difficulty === "Easy"
                      ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400"
                      : subject.difficulty === "Medium"
                        ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-400"
                        : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400"
                  }`}>
                    {subject.difficulty}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-8">
            <h2 className="mb-4 text-xl font-semibold">Additional Preferences</h2>
            <p className="text-muted-foreground">{timetableData.additionalPrefs || "No additional preferences provided."}</p>
          </div>
        </div>
      </div>
    </div>
  )
}