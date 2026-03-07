"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    // Check for Google OAuth session first
    if (status === "loading") {
      setLoading(true)
      return
    }

    if (session?.user) {
      // User signed in with Google
      const googleUser = {
        id: session.user.email,
        fullName: session.user.name,
        email: session.user.email,
        image: session.user.image,
        provider: "google",
      }
      setUser(googleUser)
      localStorage.setItem("currentUser", JSON.stringify(googleUser))
      setLoading(false)
      return
    }

    // Check localStorage for regular signup/login
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      try {
        const parsedUser = JSON.parse(currentUser)
        // Only set if not a Google user or if session is unauthenticated
        if (!parsedUser.provider || parsedUser.provider !== "google" || status === "unauthenticated") {
          setUser(parsedUser)
        }
      } catch (error) {
        console.error("[v0] Failed to parse user data:", error)
        localStorage.removeItem("currentUser")
      }
    }
    setLoading(false)
  }, [session, status])

  const login = async (email, password) => {
    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]")
      const foundUser = users.find((u) => u.email === email && u.password === password)

      if (foundUser) {
        localStorage.setItem("currentUser", JSON.stringify(foundUser))
        setUser(foundUser)
        return { success: true }
      }
      return { success: false, error: "Invalid email or password" }
    } catch (error) {
      return { success: false, error: "An error occurred during login" }
    }
  }

  const signup = async (userData) => {
    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]")

      if (users.some((u) => u.email === userData.email)) {
        return { success: false, error: "User already exists" }
      }

      const newUser = {
        id: Date.now().toString(),
        ...userData,
        createdAt: new Date().toISOString(),
      }

      users.push(newUser)
      localStorage.setItem("users", JSON.stringify(users))
      localStorage.setItem("currentUser", JSON.stringify(newUser))
      setUser(newUser)
      return { success: true }
    } catch (error) {
      return { success: false, error: "An error occurred during signup" }
    }
  }

  const logout = () => {
    localStorage.removeItem("currentUser")
    setUser(null)
    router.push("/login")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
