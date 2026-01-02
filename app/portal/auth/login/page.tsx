"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/AuthContext"
import { getPortalUrl } from "@/lib/portal-redirect"
import { Loader2, Mail, Lock } from "lucide-react"

function PortalLoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, userData, loading, signInWithGoogle, signInWithJWT } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  // Check for error in URL params
  useEffect(() => {
    const errorParam = searchParams.get("error")
    if (errorParam) {
      setError(decodeURIComponent(errorParam))
      router.replace("/portal/auth/login")
    }
  }, [searchParams, router])

  useEffect(() => {
    if (!loading && user && userData) {
      const portalUrl = getPortalUrl(userData.role, userData.isOnboarded)
      router.push(portalUrl)
    }
  }, [user, userData, loading, router])

  const handleGoogleSignIn = async () => {
    try {
      setError(null)
      await signInWithGoogle()
    } catch (err: any) {
      console.error("Sign in error:", err)
      setError(
        err.message ||
          "Failed to sign in with Google. Please check your browser console and ensure Google Client ID is configured correctly."
      )
    }
  }

  const handleJWTLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      await signInWithJWT(email, password)
      // Navigation will happen automatically via useEffect
    } catch (err: any) {
      setError(err.message || "Login failed. Please check your credentials.")
    } finally {
      setIsLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (user) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md p-6 space-y-6 shadow-xl">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Coordinator / Admin Login</h1>
          <p className="text-sm text-muted-foreground">Sign in to access your portal</p>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 text-red-700 border border-red-200 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleJWTLogin}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9 pr-24"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-2 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </span>
            ) : (
              "Sign in"
            )}
          </Button>
        </form>

        <div className="space-y-3">
          <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
            Continue with Google
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Having trouble? <Link href="/public/auth/login" className="text-blue-600 hover:text-blue-700">Try the public login</Link>
          </p>
        </div>
      </Card>
    </div>
  )
}

export default function PortalLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
      <PortalLoginContent />
    </Suspense>
  )
}










