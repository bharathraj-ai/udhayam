"use client"

import { useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { getPortalUrl } from "@/lib/portal-redirect"
import { Loader2 } from "lucide-react"

// Helper function to decode base64 in browser
function decodeBase64(str: string): string {
  try {
    return decodeURIComponent(
      atob(str)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    )
  } catch (e) {
    throw new Error("Failed to decode data")
  }
}

function AuthCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { setUserFromCallback } = useAuth()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const userParam = searchParams.get("user")
        const userDataParam = searchParams.get("userData")
        const redirectTo = searchParams.get("redirect") || "/portal/user"

        if (!userParam || !userDataParam) {
          router.push("/public/auth/login?error=missing_data")
          return
        }

        // Decode user data from base64
        const user = JSON.parse(decodeBase64(userParam))
        const userData = JSON.parse(decodeBase64(userDataParam))

        // Store in localStorage
        localStorage.setItem("user", JSON.stringify(user))

        // Update auth context
        if (setUserFromCallback) {
          setUserFromCallback(user, userData)
        }

        // Redirect based on role and onboarding status
        const portalUrl = getPortalUrl(userData.role, userData.isOnboarded)
        router.push(portalUrl)
      } catch (error) {
        console.error("Error processing auth callback:", error)
        router.push("/public/auth/login?error=callback_failed")
      }
    }

    handleCallback()
  }, [searchParams, router, setUserFromCallback])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
        <p className="text-muted-foreground">Completing sign in...</p>
      </div>
    </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  )
}

