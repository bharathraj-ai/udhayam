"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { Loader2 } from "lucide-react"
import { AdminPortalDashboard } from "@/components/portals/admin/admin-portal-dashboard"
import { AdminDashboard } from "@/components/portals/admin/admin-dashboard"
import { DepartmentAdminPortalDashboard } from "@/components/portals/admin/department-admin-portal-dashboard"
import { DepartmentAdminDashboard } from "@/components/portals/admin/department-admin-dashboard"
import { AdminEventManagement } from "@/components/portals/admin/admin-event-management"
import { CoordinatorAssignment } from "@/components/portals/admin/coordinator-assignment"
import { QRVerifyPortal } from "@/components/portals/shared/qr-verify-portal"
import { ProfileSettings } from "@/components/portals/user/profile-settings"
import { AdminSidebar } from "@/components/portals/admin/admin-sidebar"
import { DepartmentEventsView } from "@/components/portals/public/department-events-view"
import { getPortalUrl, hasPortalAccess } from "@/lib/portal-redirect"

export type AdminPage = "overview" | "dashboard" | "event-management" | "events" | "coordinator-assignment" | "qr-verify" | "profile"

function AdminPortalContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, userData, loading } = useAuth()
  const pageParam = searchParams.get("page") as AdminPage | null
  const isDepartmentAdmin = userData?.role === "department_admin"
  // Default to "dashboard" for department admins, "overview" for regular admins
  const defaultPage: AdminPage = isDepartmentAdmin ? "dashboard" : "overview"
  const [activePage, setActivePage] = useState<AdminPage>(pageParam || defaultPage)

  useEffect(() => {
    if (pageParam && ["overview", "dashboard", "event-management", "events", "coordinator-assignment", "qr-verify", "profile"].includes(pageParam)) {
      // Redirect department admins away from overview page
      if (isDepartmentAdmin && pageParam === "overview") {
        router.replace("/portal/admin?page=dashboard")
        return
      }
      setActivePage(pageParam)
    } else if (!pageParam && isDepartmentAdmin) {
      // If no page param and is department admin, set to dashboard
      setActivePage("dashboard")
    }
  }, [pageParam, isDepartmentAdmin, router])

  useEffect(() => {
    if (!loading) {
      if (!user || !userData) {
        router.push("/public/auth/login")
        return
      }

      const currentPath = "/portal/admin"
      if (!hasPortalAccess(userData.role, currentPath)) {
        const correctPortal = getPortalUrl(userData.role, userData.isOnboarded)
        router.push(correctPortal)
        return
      }
    }
  }, [user, userData, loading, router])

  const role = userData?.role || ""
  const department = userData?.department || null

  const renderContent = () => {
    if (isDepartmentAdmin) {
      switch (activePage) {
        case "dashboard":
          return <DepartmentAdminDashboard role={role} department={department} />
        case "events":
          return <DepartmentEventsView />
        case "coordinator-assignment":
          return <CoordinatorAssignment />
        case "qr-verify":
          return <QRVerifyPortal />
        case "profile":
          return <ProfileSettings />
        default:
          // Default to dashboard for department admins
          return <DepartmentAdminDashboard role={role} department={department} />
      }
    } else {
    switch (activePage) {
      case "overview":
          return <AdminPortalDashboard onNavigate={setActivePage} role={role} department={department} />
      case "dashboard":
          return <AdminDashboard role={role} department={department} />
      case "event-management":
          return <AdminEventManagement />
      case "qr-verify":
          return <QRVerifyPortal />
      case "profile":
          return <ProfileSettings />
      default:
          return <AdminPortalDashboard onNavigate={setActivePage} role={role} department={department} />
      }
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
    return null
  }

  if (!hasPortalAccess(userData.role, "/portal/admin")) {
    return null
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar - hidden on mobile */}
      <AdminSidebar activePage={activePage} setActivePage={setActivePage} role={role} />
      <div className="flex-1 w-full pb-24 md:pb-8">
        {renderContent()}
      </div>
    </div>
  )
}

export default function AdminPortalPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
      <AdminPortalContent />
    </Suspense>
  )
}
