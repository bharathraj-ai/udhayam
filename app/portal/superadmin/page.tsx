"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { Loader2, Menu, X } from "lucide-react"
import { SuperAdminSidebar } from "@/components/portals/superadmin/superadmin-sidebar"
import { SuperAdminDashboard } from "@/components/portals/superadmin/superadmin-dashboard"
import { SuperAdminUserManagement } from "@/components/portals/superadmin/superadmin-user-management"
import { SuperAdminDepartmentManagement } from "@/components/portals/superadmin/superadmin-department-management"

import { SuperAdminEventManagement } from "@/components/portals/superadmin/superadmin-event-management"
import { QRVerifyPortal } from "@/components/portals/shared/qr-verify-portal"
import { getPortalUrl, hasPortalAccess } from "@/lib/portal-redirect"
import type { SuperAdminPage } from "@/types/superadmin"

function SuperAdminPortalContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, userData, loading } = useAuth()
  const pageParam = searchParams.get("page") as SuperAdminPage | null
  const [activePage, setActivePage] = useState<SuperAdminPage>(pageParam || "overview")
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const navItems: Array<{ id: SuperAdminPage; label: string }> = [
    { id: "overview", label: "Overview" },
    { id: "user-management", label: "User Management" },
    { id: "department-management", label: "Department Management" },

    { id: "event-management", label: "Event Management" },
    { id: "qr-verify", label: "QR Verify" },
  ]

  // Update active page when URL param changes
  useEffect(() => {
    if (pageParam && ["overview", "user-management", "department-management", "event-management", "qr-verify"].includes(pageParam)) {
      setActivePage(pageParam)
    }
  }, [pageParam])

  // Handle authentication and authorization checks
  useEffect(() => {
    if (!loading) {
      if (!user || !userData) {
        router.push("/public/auth/login")
        return
      }

      // Check if user has access to superadmin portal
      const currentPath = "/portal/superadmin"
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
      case "overview":
        return <SuperAdminDashboard onNavigate={setActivePage} />
      case "user-management":
        return <SuperAdminUserManagement />
      case "department-management":
        return <SuperAdminDepartmentManagement />

      case "event-management":
        return <SuperAdminEventManagement />
      case "qr-verify":
        return <QRVerifyPortal />
      default:
        return <SuperAdminDashboard onNavigate={setActivePage} />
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

  // Double-check access before rendering
  if (!hasPortalAccess(userData.role, "/portal/superadmin")) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar hidden on mobile */}
      <SuperAdminSidebar activePage={activePage} setActivePage={setActivePage} className="hidden md:block" />

      {/* Mobile toggle button */}
      <div className="md:hidden fixed top-3 left-3 z-50">
        <button
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          className="p-2 rounded-md border border-border bg-background/90 backdrop-blur shadow-sm hover:bg-muted"
          aria-label="Toggle navigation"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {mobileNavOpen && (
        <div className="md:hidden fixed top-14 right-3 left-3 z-40 bg-background/98 backdrop-blur border border-border shadow-lg rounded-lg overflow-hidden">
          <div className="flex flex-col divide-y divide-border">
            {navItems.map((item) => {
              const isActive = activePage === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id)
                    setMobileNavOpen(false)
                  }}
                  className={`flex items-center gap-3 px-4 py-3 text-left ${isActive ? "bg-red-600 text-white" : "hover:bg-muted text-foreground"
                    }`}
                >
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              )
            })}
            <div className="flex flex-col">
              <button
                onClick={async () => {
                  try {
                    await fetch("/api/auth/logout", { method: "POST" })
                  } catch (e) {
                    // ignore logout errors for now
                  }
                  setMobileNavOpen(false)
                  router.push("/public/auth/login")
                }}
                className="flex items-center gap-3 px-4 py-3 text-left hover:bg-muted text-foreground"
              >
                <span className="text-sm font-medium">Logout</span>
              </button>
              <button
                onClick={() => {
                  setMobileNavOpen(false)
                  router.push("/public?skipIntro=true")
                }}
                className="flex items-center gap-3 px-4 py-3 text-left hover:bg-muted text-foreground border-t border-border"
              >
                <span className="text-sm font-medium">Public Portal</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1">
        {renderContent()}
      </div>
    </div>
  )
}

export default function SuperAdminPortalPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
      <SuperAdminPortalContent />
    </Suspense>
  )
}
