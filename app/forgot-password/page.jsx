"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button.jsx"
import { Input } from "@/components/ui/input.jsx"
import { Label } from "@/components/ui/label.jsx"
import { ArrowLeft, Mail } from "lucide-react"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const validateEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!email) {
      setError("Email is required")
      return
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]")
      const userExists = users.some((u) => u.email === email)

      if (!userExists) {
        setError("No account found with this email address")
        setIsLoading(false)
        return
      }

      console.log("[v0] Password reset email sent (simulated)")
      setIsSubmitted(true)
    } catch (error) {
      console.error("[v0] Password reset error:", error)
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                <Mail className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <h2 className="mb-2 text-2xl font-bold text-foreground">Check your email</h2>
            <p className="mb-6 text-muted-foreground">
              We've sent a password reset link to <strong>{email}</strong>
            </p>
            <p className="mb-6 text-sm text-muted-foreground">
              Didn't receive the email? Check your spam folder or{" "}
              <button onClick={() => setIsSubmitted(false)} className="text-primary hover:underline">
                try again
              </button>
            </p>
            <Link href="/login">
              <Button className="w-full">Back to Login</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
      <div className="w-full max-w-md">
        {/* Logo and Header */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <div className="mb-4 flex items-center justify-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                <span className="text-2xl font-bold text-primary-foreground">SH</span>
              </div>
              <h1 className="text-3xl font-bold text-foreground">Study Hub</h1>
            </div>
          </Link>
          <p className="text-muted-foreground">Reset your password</p>
        </div>

        {/* Forgot Password Form */}
        <div className="rounded-2xl border border-border bg-card p-8 shadow-lg">
          <Link
            href="/login"
            className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to login
          </Link>

          <h2 className="mb-2 text-2xl font-bold text-foreground">Forgot password?</h2>
          <p className="mb-6 text-sm text-muted-foreground">No worries, we'll send you reset instructions.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">
                Email Address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError("")
                }}
                className={`h-11 ${error ? "border-red-500" : ""}`}
              />
              {error && <p className="text-xs text-red-500">{error}</p>}
            </div>

            {/* Submit Button */}
            <Button type="submit" className="h-11 w-full text-base font-semibold" disabled={isLoading}>
              {isLoading ? "Sending..." : "Reset Password"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
