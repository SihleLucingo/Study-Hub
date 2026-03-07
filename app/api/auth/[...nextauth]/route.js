import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"

// Validate environment variables
const validateConfig = () => {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  
  if (!clientId || clientId === "your-google-client-id-here") {
    console.error("⚠️  GOOGLE_CLIENT_ID is not configured in .env.local")
  }
  
  if (!clientSecret || clientSecret === "your-google-client-secret-here") {
    console.error("⚠️  GOOGLE_CLIENT_SECRET is not configured in .env.local")
  }
  
  return { clientId: clientId || "", clientSecret: clientSecret || "" }
}

const { clientId, clientSecret } = validateConfig()

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId,
      clientSecret,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // Save user to localStorage (handled on client side)
      return true
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub
      }
      return session
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production",
  debug: process.env.NODE_ENV === "development",
})

export { handler as GET, handler as POST }
