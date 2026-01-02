"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"
import { getPortalUrl } from "@/lib/portal-redirect"
import { Loader2, Mail, Lock, ArrowLeft } from "lucide-react"
import dynamic from "next/dynamic"

// Dynamically import MagicalCursor to avoid SSR issues
const MagicalCursor = dynamic(() => import("@/components/home-page-ui/MagicalCursor"), {
  ssr: false,
})
import BackButton from "@/components/home-page-ui/BackButton"

function LoginPageContent() {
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
      router.replace("/public/auth/login")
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
    } catch (error: any) {
      console.error("Sign in error:", error)
      setError(
        error.message ||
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
    } catch (error: any) {
      setError(error.message || "Login failed. Please check your credentials.")
    } finally {
      setIsLoading(false)
    }
  }

  // Inline styles for magical theme
  const pageStyle = {
    background: 'linear-gradient(180deg, #0a0a0f 0%, #0d1321 50%, #050508 100%)',
    backgroundImage: 'url(/hp_cinematic_bg.png)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={pageStyle}>
        <Loader2 className="w-8 h-8 animate-spin text-[#c9a227]" />
      </div>
    )
  }

  if (user) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen relative" style={pageStyle}>
      {/* Magical Cursor */}
      <MagicalCursor />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-[rgba(5,5,8,0.7)]" />

      {/* Back Button */}
      <BackButton />

      <main className="relative z-10 flex-1 flex items-center justify-center min-h-screen py-12 px-4">
        <div className="w-full max-w-md">
          {/* Sign In Card */}
          <div
            className="rounded-xl p-8 backdrop-blur-md"
            style={{
              background: 'linear-gradient(180deg, rgba(13,19,33,0.9) 0%, rgba(5,5,8,0.95) 100%)',
              border: '1px solid rgba(201,162,39,0.2)',
            }}
          >
            <div className="space-y-6">
              {/* Header */}
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold text-[#c9a227] tracking-wider">
                  Welcome to
                </h1>
                <h2 className="text-2xl font-bold text-[#c9a227] tracking-[0.2em] uppercase">
                  UDHAYAM
                </h2>
                <p className="text-[#8b7355] text-sm">Sign in to continue to your account</p>
              </div>

              {/* JWT Login Form */}
              <form onSubmit={handleJWTLogin} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-[#d4c5a9] mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#8b7355]" />
                    <input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-lg text-[#d4c5a9] placeholder-[#8b7355] focus:outline-none transition-all cursor-text"
                      style={{
                        background: 'rgba(5,5,8,0.6)',
                        border: '1px solid rgba(201,162,39,0.2)',
                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-[#d4c5a9] mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#8b7355]" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-16 py-3 rounded-lg text-[#d4c5a9] placeholder-[#8b7355] focus:outline-none transition-all cursor-text"
                      style={{
                        background: 'rgba(5,5,8,0.6)',
                        border: '1px solid rgba(201,162,39,0.2)',
                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-[#8b7355] hover:text-[#c9a227] text-sm transition-colors cursor-pointer"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-transparent text-[#d4c5a9] font-semibold rounded-lg hover:bg-[rgba(201,162,39,0.1)] hover:text-[#c9a227] transition-all duration-300 tracking-wider cursor-pointer"
                  style={{
                    border: '1px solid rgba(201,162,39,0.4)',
                  }}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Signing in...
                    </span>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full" style={{ borderTop: '1px solid rgba(201,162,39,0.15)' }}></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="px-3 text-[#8b7355] tracking-wider" style={{ background: '#0d1321' }}>Or continue with</span>
                </div>
              </div>

              {/* Google Sign In */}
              <button
                onClick={handleGoogleSignIn}
                className="w-full py-3 text-[#d4c5a9] rounded-lg flex items-center justify-center gap-3 hover:bg-[rgba(201,162,39,0.25)] transition-all duration-300 cursor-pointer"
                style={{
                  background: 'rgba(201,162,39,0.15)',
                  border: '1px solid rgba(201,162,39,0.3)',
                }}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#c9a227"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#c9a227"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#c9a227"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#c9a227"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="tracking-wider">Continue with Google</span>
              </button>

              {error && (
                <div className="p-3 rounded-lg" style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)' }}>
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              <div className="text-center">
                <p className="text-sm text-[#8b7355]">
                  Don't have an account?{" "}
                  <Link href="/public/auth/register" className="text-[#c9a227] hover:text-[#d4af37] font-medium transition-colors cursor-pointer">
                    Sign up
                  </Link>
                </p>
              </div>

              <p className="text-xs text-center text-[#8b7355]">
                By signing in, you agree to our{" "}
                <span className="text-[#c9a227]">Terms of Service</span> and{" "}
                <span className="text-[#c9a227]">Privacy Policy</span>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#050508' }}>
        <Loader2 className="w-8 h-8 animate-spin text-[#c9a227]" />
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  )
}
