"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button.jsx"
import { Input } from "@/components/ui/input.jsx"
import { Textarea } from "@/components/ui/textarea.jsx"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.jsx"
import { Plus, X } from "lucide-react"
import { useRouter } from "next/navigation"

export default function TimetablePage() {
  const router = useRouter()
  const [studyDays, setStudyDays] = useState("7")
  const [dailyHours, setDailyHours] = useState("4")
  const [focusTime, setFocusTime] = useState("morning")
  const [subjects, setSubjects] = useState([
    { name: "Networks 511", difficulty: "Hard" },
    { name: "Programming 622", difficulty: "Medium" },
    { name: "Cloud Computing", difficulty: "Hard" },
  ])
  const [additionalPrefs, setAdditionalPrefs] = useState("I need more time for Network 511")

  const addSubject = () => {
    setSubjects([...subjects, { name: "", difficulty: "Medium" }])
  }

  const removeSubject = (index) => {
    setSubjects(subjects.filter((_, i) => i !== index))
  }

  const updateSubject = (index, field, value) => {
    const updated = [...subjects]
    updated[index] = { ...updated[index], [field]: value }
    setSubjects(updated)
  }

  const generateTimetable = () => {
    const timetableData = {
      studyDays,
      dailyHours,
      focusTime,
      subjects,
      additionalPrefs,
    }
    localStorage.setItem("timetableData", JSON.stringify(timetableData))
    router.push("/timetable/view")
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-8 py-12">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="mb-12 flex items-center gap-4">
          <div>
            <h1 className="font-serif text-4xl font-semibold text-foreground">Study Hub Timetable Generator</h1>
            <p className="mt-2 text-muted-foreground">
              Create your personalized study schedule based on your subjects, difficulty levels, and preferences
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-8 rounded-3xl bg-card p-8 shadow-sm">
          {/* Study Preferences */}
          <div>
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold text-foreground">
              <span className="text-2xl">⚙️</span>
              Your Study Preferences
            </h2>

            <div className="grid gap-6 md:grid-cols-3">
              {/* Available Study Days */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                  <span>📅</span>
                  Available Study Days
                </label>
                <Select value={studyDays} onValueChange={setStudyDays}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 days (Weekdays)</SelectItem>
                    <SelectItem value="6">6 days</SelectItem>
                    <SelectItem value="7">7 days (Full week)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Daily Study Hours */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                  <span>🕐</span>
                  Daily Study Hours
                </label>
                <Input
                  type="number"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(e.target.value)}
                  className="rounded-xl"
                  placeholder="4 hrs"
                />
              </div>

              {/* Preferred Focus Time */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                  <span>🧠</span>
                  Preferred Focus Time
                </label>
                <Select value={focusTime} onValueChange={setFocusTime}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="morning">Morning (Most focused)</SelectItem>
                    <SelectItem value="afternoon">Afternoon</SelectItem>
                    <SelectItem value="evening">Evening</SelectItem>
                    <SelectItem value="night">Night</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Subjects & Difficulty */}
          <div>
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold text-foreground">
              <span className="text-2xl">📚</span>
              Your Subjects & Difficulty
            </h2>

            <div className="space-y-3">
              {subjects.map((subject, index) => (
                <div key={index} className="flex gap-3">
                  <Input
                    value={subject.name}
                    onChange={(e) => updateSubject(index, "name", e.target.value)}
                    placeholder="Subject name"
                    className="flex-1 rounded-xl"
                  />
                  <Select
                    value={subject.difficulty}
                    onValueChange={(value) => updateSubject(index, "difficulty", value)}
                  >
                    <SelectTrigger className="w-32 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                  {subjects.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSubject(index)}
                      className="rounded-xl text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  )}
                </div>
              ))}

              <Button onClick={addSubject} className="w-full rounded-xl bg-green-500 text-white hover:bg-green-600">
                <Plus className="mr-2 h-5 w-5" />
                Add Subject
              </Button>
            </div>
          </div>

          {/* Additional Preferences */}
          <div>
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold text-foreground">
              <span className="text-2xl">💬</span>
              Additional Preferences
            </h2>
            <Textarea
              value={additionalPrefs}
              onChange={(e) => setAdditionalPrefs(e.target.value)}
              placeholder="Any specific requirements or preferences..."
              className="min-h-24 rounded-xl"
            />
          </div>

          {/* Generate Button */}
          <Button
            onClick={generateTimetable}
            className="w-full rounded-xl bg-blue-600 py-6 text-lg font-semibold text-white hover:bg-blue-700"
          >
            Generate Timetable
          </Button>
        </div>
      </div>
    </div>
  )
}
