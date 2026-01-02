"use client"

import { useState, useEffect, Suspense } from "react"
import Image from "next/image"
import { useSearchParams, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { Loader2, LogOut } from "lucide-react"
import { CoordinatorSidebar } from "@/components/portals/coordinator/coordinator-sidebar"
import { EventListView } from "@/components/portals/coordinator/event-list-view"
import { QRVerifyPortal } from "@/components/portals/shared/qr-verify-portal"
import { CoordinatorReports } from "@/components/portals/coordinator/coordinator-reports"
import { AttendanceScanner } from "@/components/portals/coordinator/attendance-scanner"
import { getPortalUrl, hasPortalAccess } from "@/lib/portal-redirect"

export type CoordinatorPage = "scan" | "registrations" | "reports" | "attendance"

function CoordinatorPortalContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, userData, loading, logout } = useAuth()
  const pageParam = searchParams.get("page") as CoordinatorPage | null
  const [activePage, setActivePage] = useState<CoordinatorPage>(pageParam || "scan")

  // Update active page when URL param changes
  useEffect(() => {
    if (pageParam && ["scan", "registrations", "reports", "attendance"].includes(pageParam)) {
      setActivePage(pageParam)
    }
  }, [pageParam])

  // Handle authentication and authorization checks
  useEffect(() => {
    if (!loading) {
      if (!user || !userData) {
        router.push("/portal/auth/login")
        return
      }

      // Check if user has access to coordinator portal
      const currentPath = "/portal/coordinator"
      if (!hasPortalAccess(userData.role, currentPath)) {
        // Redirect to appropriate portal based on role
        const correctPortal = getPortalUrl(userData.role, userData.isOnboarded)
        router.push(correctPortal)
        return
      }
    }
  }, [user, userData, loading, router])

  const renderContent = () => {
    switch (activePage) {
      case "scan":
        return <QRVerifyPortal />
      case "registrations":
        return (
          <EventListView
            title="My Event Registrations"
            description="See details for events you coordinate and their registrations."
          />
        )
      case "reports":
        return <CoordinatorReports />
      case "attendance":
        return <AttendanceScanner />
      default:
        return <QRVerifyPortal />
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
    router.push("/portal/auth/login")
    return null // Will redirect
  }

  // Double-check access before rendering
  if (!hasPortalAccess(userData.role, "/portal/coordinator")) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <div className="hidden md:block">
        <CoordinatorSidebar activePage={activePage} setActivePage={setActivePage} />
      </div>
      <div className="flex-1 w-full pb-24 md:pb-8">
        <div className="flex items-center justify-between gap-3 px-4 pt-4 md:px-6 md:pt-6">
          <Image
            src="https://res.cloudinary.com/dicccbpll/image/upload/v1765427927/udhayam/images/public/udhayam-logo.avif"
            alt="UDHAYAM Logo"
            width={320}
            height={96}
            className="h-14 w-auto object-contain md:h-16"
            priority
          />
          <button
            onClick={async () => {
              try {
                await logout()
                router.push("/portal/auth/login")
              } catch (e) {
                console.error("Logout failed", e)
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold text-foreground shadow-sm hover:bg-muted transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
        {renderContent()}
      </div>
    </div>
  )
}

export default function CoordinatorPortalPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
      <CoordinatorPortalContent />
    </Suspense>
  )
}
