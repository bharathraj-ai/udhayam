"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { Loader2, QrCode } from "lucide-react"
import { UserSidebar } from "@/components/portals/user/user-sidebar"
import { Dashboard } from "@/components/portals/user/dashboard"
import { ProfileSettings } from "@/components/portals/user/profile-settings"
import { OnboardingForm } from "@/components/portals/user/onboarding-form"
import EntryQRPage from "@/app/qr/entry/page"
import { Footer } from "@/components/footer"
import { getPortalUrl, hasPortalAccess } from "@/lib/portal-redirect"
import AnimatedStars from "@/components/home-page-ui/AnimatedStars"
import "../../public/imported-home/home-globals.css"
import { BackgroundMagic } from "@/components/ui/background-magic"
import MagicalCursor from "@/components/home-page-ui/MagicalCursor"

export type UserPage = "dashboard" | "profile" | "onboarding" | "gatepass"

function UserPortalContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, userData, loading } = useAuth()
  const pageParam = searchParams.get("page") as UserPage | null
  const [activePage, setActivePage] = useState<UserPage>(pageParam || "dashboard")

  // Update active page when URL param changes
  useEffect(() => {
    if (pageParam && ["dashboard", "profile", "onboarding", "gatepass"].includes(pageParam)) {
      setActivePage(pageParam)
    } else {
      setActivePage("dashboard")
    }
  }, [pageParam])

  // Handle authentication, authorization, and onboarding checks
  useEffect(() => {
    if (!loading) {
      if (!user || !userData) {
        router.push("/public/auth/login")
        return
      }

      // Check if user has access to user portal (should be student_user only)
      const currentPath = "/portal/user"
      if (!hasPortalAccess(userData.role, currentPath)) {
        // Redirect to appropriate portal based on role
        const correctPortal = getPortalUrl(userData.role, userData.isOnboarded)
        router.replace(correctPortal)
        return
      }

      // Handle onboarding checks
      if (!userData.isOnboarded && activePage !== "onboarding") {
        setActivePage("onboarding")
      } else if (userData.isOnboarded && activePage === "onboarding") {
        setActivePage("dashboard")
      }
    }
  }, [user, userData, loading, router, activePage])

  const renderContent = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard onNavigate={(page) => setActivePage(page as UserPage)} />
      case "profile":
        return <ProfileSettings />
      case "gatepass":
        return (
          <main className="flex-1 py-8 px-4 md:px-8 lg:px-12">
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="flex items-center gap-3">
                <QrCode className="w-6 h-6 text-blue-600" />
                <div>
                  <h2 className="text-2xl font-semibold">Gate Pass</h2>
                  <p className="text-sm text-muted-foreground">
                    Your entry QR code for campus gate verification
                  </p>
                </div>
              </div>
              <EntryQRPage />
            </div>
          </main>
        )
      case "onboarding":
        return (
          <main className="flex-1 py-12 px-4 md:px-8 lg:px-12">
            <div className="max-w-2xl mx-auto">
              <OnboardingForm />
            </div>
          </main>
        )
      default:
        return <Dashboard onNavigate={(page) => setActivePage(page as UserPage)} />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!user || !userData) {
    return null // Will redirect
  }

  // Double-check access before rendering - only student_user allowed
  if (userData.role !== "student_user") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  // Hide sidebar on onboarding page
  if (activePage === "onboarding") {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <BackgroundMagic />
        <AnimatedStars />
        <MagicalCursor />
        <div className="relative z-10">
          {renderContent()}
          <Footer />
        </div>
      </div>
    )
  }

  /* Inline styles removed in favor of .magical-bg class */

  return (
    <div className="magical-bg min-h-screen flex overflow-x-hidden relative">
      {/* Dark overlay for readability - Reduced opacity to allow magical background to shine through */}
      {/* <div className="absolute inset-0 bg-[rgba(5,5,8,0.85)] z-0 pointer-events-none" /> */}

      {/* Background Stars */}
      <AnimatedStars />
      <MagicalCursor />

      {/* Sidebar hidden on mobile, shown on md+ */}
      <div className="relative z-10 hidden md:block border-r border-[rgba(201,162,39,0.2)]">
        <UserSidebar activePage={activePage} setActivePage={setActivePage} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col relative z-10 overflow-y-auto h-screen">
        {renderContent()}
      </div>
    </div>
  )
}

export default function UserPortalPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>}>
      <UserPortalContent />
    </Suspense>
  )
}
