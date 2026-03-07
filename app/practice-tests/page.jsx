"use client"

import { useState } from "react"
import { Send, Menu, ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button.jsx"
import { Input } from "@/components/ui/input.jsx"
import { Badge } from "@/components/ui/badge.jsx"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.jsx"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group.jsx"
import { Label } from "@/components/ui/label.jsx"

const quickTests = [
  { 
    name: "SAT Maths", 
    questions: 5, 
    description: "Quick SAT Math practice test",
    questionsData: [
      {
        id: 1,
        question: "If 3x + 5 = 20, what is the value of x?",
        options: ["3", "5", "7", "15"],
        correctAnswer: 1
      },
      {
        id: 2,
        question: "What is the area of a circle with radius 4?",
        options: ["8π", "16π", "32π", "64π"],
        correctAnswer: 1
      },
      {
        id: 3,
        question: "Solve for y: 2y - 7 = 11",
        options: ["7", "9", "11", "18"],
        correctAnswer: 1
      },
      {
        id: 4,
        question: "What is 15% of 200?",
        options: ["20", "25", "30", "35"],
        correctAnswer: 2
      },
      {
        id: 5,
        question: "If a triangle has sides of length 3, 4, and 5, what type of triangle is it?",
        options: ["Equilateral", "Isosceles", "Right", "Scalene"],
        correctAnswer: 2
      }
    ]
  },
  { 
    name: "Geometry", 
    questions: 5, 
    description: "Geometry fundamentals quiz",
    questionsData: [
      {
        id: 1,
        question: "What is the sum of interior angles in a triangle?",
        options: ["90°", "180°", "270°", "360°"],
        correctAnswer: 1
      },
      {
        id: 2,
        question: "How many sides does a hexagon have?",
        options: ["5", "6", "7", "8"],
        correctAnswer: 1
      },
      {
        id: 3,
        question: "What is the formula for the area of a rectangle?",
        options: ["Length × Width", "Base × Height", "½ × Base × Height", "Side²"],
        correctAnswer: 0
      },
      {
        id: 4,
        question: "What do you call a polygon with eight sides?",
        options: ["Hexagon", "Heptagon", "Octagon", "Nonagon"],
        correctAnswer: 2
      },
      {
        id: 5,
        question: "In a right triangle, what is the side opposite the right angle called?",
        options: ["Adjacent", "Opposite", "Hypotenuse", "Base"],
        correctAnswer: 2
      }
    ]
  },
  { 
    name: "World Capitals", 
    questions: 5, 
    description: "Test your geography knowledge",
    questionsData: [
      {
        id: 1,
        question: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correctAnswer: 2
      },
      {
        id: 2,
        question: "What is the capital of Japan?",
        options: ["Seoul", "Beijing", "Tokyo", "Bangkok"],
        correctAnswer: 2
      },
      {
        id: 3,
        question: "What is the capital of Australia?",
        options: ["Sydney", "Melbourne", "Canberra", "Perth"],
        correctAnswer: 2
      },
      {
        id: 4,
        question: "What is the capital of Brazil?",
        options: ["Rio de Janeiro", "São Paulo", "Brasília", "Salvador"],
        correctAnswer: 2
      },
      {
        id: 5,
        question: "What is the capital of Canada?",
        options: ["Toronto", "Vancouver", "Montreal", "Ottawa"],
        correctAnswer: 3
      }
    ]
  },
]

export default function PracticeTestsPage() {
  const [message, setMessage] = useState("")
  const [mockExams, setMockExams] = useState([])
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [currentTest, setCurrentTest] = useState(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [testCompleted, setTestCompleted] = useState(false)
  const [score, setScore] = useState(0)

  const handleQuickTest = (test) => {
    setCurrentTest(test)
    setCurrentQuestionIndex(0)
    setSelectedAnswers({})
    setTestCompleted(false)
    setScore(0)
  }

  const handleAnswerSelect = (questionId, answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: answerIndex
    })
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < currentTest.questionsData.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    } else {
      // Finish test
      calculateScore()
      setTestCompleted(true)
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const calculateScore = () => {
    let correct = 0
    currentTest.questionsData.forEach(question => {
      if (selectedAnswers[question.id] === question.correctAnswer) {
        correct++
      }
    })
    const finalScore = Math.round((correct / currentTest.questionsData.length) * 100)
    setScore(finalScore)
    
    // Add to mock exams
    const newExam = {
      id: Date.now().toString(),
      subject: currentTest.name,
      questions: currentTest.questions,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      score: finalScore
    }
    setMockExams([...mockExams, newExam])
  }

  const handleRestartTest = () => {
    setCurrentTest(null)
    setCurrentQuestionIndex(0)
    setSelectedAnswers({})
    setTestCompleted(false)
    setScore(0)
  }

  const handleBackToTests = () => {
    setCurrentTest(null)
  }

  if (currentTest) {
    const currentQuestion = currentTest.questionsData[currentQuestionIndex]
    
    if (testCompleted) {
      return (
        <div className="flex h-full">
          {/* Main Content */}
          <div className="flex flex-1 flex-col">
            {/* Header */}
            <header className="flex items-center justify-between border-b border-border px-8 py-6">
              <h1 className="text-2xl font-medium text-muted-foreground">Practice Tests</h1>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </header>

            {/* Test Results */}
            <div className="flex-1 overflow-auto px-8 py-12">
              <div className="mx-auto max-w-3xl space-y-8">
                <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Test Completed!</span>
                      <span className="text-2xl font-bold">{score}%</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-4">
                      You scored {score}% on the {currentTest.name} test.
                    </p>
                    <div className="flex gap-3">
                      <Button onClick={handleRestartTest}>Retake Test</Button>
                      <Button variant="outline" onClick={handleBackToTests}>Back to Tests</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Tests */}
          <div className="hidden w-96 border-l border-border bg-card lg:block">
            <Tabs defaultValue="tests" className="h-full">
              <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0">
                <TabsTrigger
                  value="tests"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                >
                  Tests
                </TabsTrigger>
              </TabsList>
              <TabsContent value="tests" className="p-6">
                {mockExams.length === 0 ? (
                  <p className="text-center text-muted-foreground">No mock exams yet.</p>
                ) : (
                  <div className="space-y-4">
                    {mockExams.map((exam) => (
                      <div key={exam.id} className="rounded-xl border border-border bg-background p-4">
                        <h3 className="font-medium">{exam.subject}</h3>
                        <p className="text-sm text-muted-foreground">
                          {exam.questions} questions • {exam.date}
                        </p>
                        {exam.score && <p className="mt-2 text-sm font-medium">Score: {exam.score}%</p>}
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      )
    }

    return (
      <div className="flex h-full">
        {/* Main Content */}
        <div className="flex flex-1 flex-col">
          {/* Header */}
          <header className="flex items-center justify-between border-b border-border px-8 py-6">
            <Button variant="ghost" onClick={handleBackToTests} className="flex items-center gap-2">
              <ChevronLeft className="h-4 w-4" />
              Back to Tests
            </Button>
            <h1 className="text-2xl font-medium text-muted-foreground">{currentTest.name}</h1>
            <Button variant="ghost" size="icon" className="lg:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </header>

          {/* Test Question */}
          <div className="flex-1 overflow-auto px-8 py-12">
            <div className="mx-auto max-w-3xl space-y-8">
              <Card>
                <CardHeader>
                  <div className="flex justify-between">
                    <CardTitle>Question {currentQuestionIndex + 1} of {currentTest.questionsData.length}</CardTitle>
                    <span className="text-sm text-muted-foreground">
                      {Math.round(((currentQuestionIndex + 1) / currentTest.questionsData.length) * 100)}%
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-6 text-lg">{currentQuestion.question}</p>
                  
                  <RadioGroup 
                    value={selectedAnswers[currentQuestion.id]?.toString() || ""}
                    onValueChange={(value) => handleAnswerSelect(currentQuestion.id, parseInt(value))}
                  >
                    {currentQuestion.options.map((option, index) => (
                      <div key={index} className="flex items-center space-x-3 py-2">
                        <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                        <Label htmlFor={`option-${index}`} className="text-base">
                          {option}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                  
                  <div className="mt-8 flex justify-between">
                    <Button 
                      onClick={handlePreviousQuestion} 
                      disabled={currentQuestionIndex === 0}
                      variant="outline"
                    >
                      Previous
                    </Button>
                    <Button 
                      onClick={handleNextQuestion}
                    >
                      {currentQuestionIndex === currentTest.questionsData.length - 1 ? "Finish Test" : "Next"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Tests */}
        <div className="hidden w-96 border-l border-border bg-card lg:block">
          <Tabs defaultValue="tests" className="h-full">
            <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0">
              <TabsTrigger
                value="tests"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
              >
                Tests
              </TabsTrigger>
            </TabsList>
            <TabsContent value="tests" className="p-6">
              {mockExams.length === 0 ? (
                <p className="text-center text-muted-foreground">No mock exams yet.</p>
              ) : (
                <div className="space-y-4">
                  {mockExams.map((exam) => (
                    <div key={exam.id} className="rounded-xl border border-border bg-background p-4">
                      <h3 className="font-medium">{exam.subject}</h3>
                      <p className="text-sm text-muted-foreground">
                        {exam.questions} questions • {exam.date}
                      </p>
                      {exam.score && <p className="mt-2 text-sm font-medium">Score: {exam.score}%</p>}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full">
      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-border px-8 py-6">
          <h1 className="text-2xl font-medium text-muted-foreground">Practice Tests</h1>
          <Button variant="ghost" size="icon" className="lg:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto px-8 py-12">
          <div className="mx-auto max-w-3xl space-y-8">
            {/* Quick Mock Tests Section */}
            <div className="space-y-4">
              <h2 className="text-3xl font-semibold">Quick Mock Tests</h2>
              <p className="text-lg text-muted-foreground">Start a practice test immediately with our quick options.</p>
              
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {quickTests.map((test) => (
                  <div 
                    key={test.name} 
                    className="rounded-xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md"
                  >
                    <h3 className="mb-2 text-lg font-semibold">{test.name}</h3>
                    <p className="mb-4 text-sm text-muted-foreground">{test.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{test.questions} questions</span>
                      <Button 
                        onClick={() => handleQuickTest(test)}
                        className="rounded-full"
                      >
                        Start Test
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Tests */}
      <div className="hidden w-96 border-l border-border bg-card lg:block">
        <Tabs defaultValue="tests" className="h-full">
          <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0">
            <TabsTrigger
              value="tests"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
            >
              Tests
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tests" className="p-6">
            {mockExams.length === 0 ? (
              <p className="text-center text-muted-foreground">No mock exams yet.</p>
            ) : (
              <div className="space-y-4">
                {mockExams.map((exam) => (
                  <div key={exam.id} className="rounded-xl border border-border bg-background p-4">
                    <h3 className="font-medium">{exam.subject}</h3>
                    <p className="text-sm text-muted-foreground">
                      {exam.questions} questions • {exam.date}
                    </p>
                    {exam.score && <p className="mt-2 text-sm font-medium">Score: {exam.score}%</p>}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}