"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  CalendarRange,
  Home,
  LayoutDashboard,
  Menu,
  Phone,
  User,
  QrCode,
  Scan,
  ListChecks,
  FileText,
  UserCheck,
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { getPortalUrl } from "@/lib/portal-redirect"
import type { PublicPage } from "@/app/public/page"

type NavSection = PublicPage | "dashboard"

interface MobileBottomNavProps {
  activePage?: PublicPage
  onNavigate?: (page: PublicPage) => void
}

export function MobileBottomNav({ activePage, onNavigate }: MobileBottomNavProps = {}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { user, userData } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)
  const role = userData?.role?.toLowerCase() || ""
  const pageParam = searchParams?.get("page")
  const isAdmin = role.includes("admin")
  const isDepartmentAdmin = role === "department_admin"
  const isCoordinator = role.includes("coordinator")

  // Determine which tab should be highlighted based on route or provided prop
  const derivedActive = useMemo(() => {
    if (isAdmin && pathname?.startsWith("/portal/admin")) {
      // For department admin, don't show overview as active
      if (isDepartmentAdmin) {
        const page = pageParam || "dashboard"
        // Map "events" page to "admin-events" for highlighting
        return page === "events" ? "admin-events" : `admin-${page}`
      }
      return `admin-${pageParam || "overview"}`
    }
    if (isCoordinator && pathname?.startsWith("/portal/coordinator")) {
      return `coord-${pageParam || "scan"}`
    }
    if (activePage) return activePage
    
    // For public pages, check pageParam first, then pathname
    if (pathname?.startsWith("/public")) {
      const publicPageParam = (pageParam as PublicPage | null) || null
      if (publicPageParam) {
        return publicPageParam
      }
      // Fallback: check pathname for specific routes
      if (pathname === "/public/events" || pathname?.includes("/events")) {
        return "events"
      }
      return "home"
    }
    if (pathname?.startsWith("/portal")) {
      return "dashboard"
    }
    return "home"
  }, [activePage, isAdmin, isDepartmentAdmin, isCoordinator, pageParam, pathname])

  useEffect(() => {
    if (!isMenuOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (sheetRef.current && !sheetRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isMenuOpen])

  const handleNavigate = (page: PublicPage) => {
    if (onNavigate) {
      onNavigate(page)
    } else {
      const target = page === "home" ? "/public" : `/public?page=${page}`
      router.push(target)
    }
    setIsMenuOpen(false)
  }

  const handleEvents = () => {
    // Always navigate to public events page, replacing current history
    router.push("/public?page=events")
    setIsMenuOpen(false)
  }

  const handleDashboard = () => {
    // Keep nav visible by routing to the dashboard without unmounting (component is global)
    if (user && userData?.isOnboarded) {
      // Route to appropriate portal based on role
      const portalUrl = getPortalUrl(userData.role, userData.isOnboarded)
      router.push(portalUrl)
    } else {
      router.push("/public/auth/login")
    }
    setIsMenuOpen(false)
  }

  const handleProfile = () => {
    if (!user || !userData) {
      router.push("/public/auth/login")
      setIsMenuOpen(false)
      return
    }
    // Route to appropriate portal profile based on role
    if (userData.role === "admin" || userData.role === "department_admin") {
      router.push("/portal/admin?page=profile")
    } else if (userData.role === "coordinator") {
      router.push("/portal/coordinator?page=profile")
    } else if (userData.role === "superadmin") {
      router.push("/portal/superadmin?page=profile")
    } else {
      router.push("/portal/user?page=profile")
    }
    setIsMenuOpen(false)
  }

  const handleGatepass = () => {
    if (!user || !userData) {
      router.push("/public/auth/login")
      setIsMenuOpen(false)
      return
    }
    // Only student_user can access gatepass
    if (userData.role !== "student_user") {
      // Redirect to appropriate portal
      const portalUrl = getPortalUrl(userData.role, userData.isOnboarded)
      router.push(portalUrl)
    } else {
      router.push("/portal/user?page=gatepass")
    }
    setIsMenuOpen(false)
  }

  const tabBase =
    "w-full text-center flex flex-col items-center justify-center gap-1 rounded-2xl py-3 text-xs font-semibold transition-colors"
  const tabActive = "bg-muted text-foreground"
  const tabInactive = "text-muted-foreground hover:text-foreground"

  // Build nav set based on role + route
  const navItems = useMemo(() => {
    if (isAdmin && pathname?.startsWith("/portal/admin")) {
      // Department admin nav (no Overview)
      if (isDepartmentAdmin) {
        return [
          {
            id: "admin-dashboard",
            label: "Dashboard",
            icon: LayoutDashboard,
            onClick: () => router.push("/portal/admin?page=dashboard"),
          },
          {
            id: "admin-events",
            label: "Events",
            icon: CalendarRange,
            onClick: () => router.push("/portal/admin?page=events"),
          },
          {
            id: "more",
            label: "More",
            icon: Menu,
            onClick: () => setIsMenuOpen((prev) => !prev),
            isMenu: true,
          },
        ]
      }
      // Regular admin nav (with Overview)
      return [
        {
          id: "admin-overview",
          label: "Overview",
          icon: Home,
          onClick: () => router.push("/portal/admin?page=overview"),
        },
        {
          id: "admin-dashboard",
          label: "Dashboard",
          icon: LayoutDashboard,
          onClick: () => router.push("/portal/admin?page=dashboard"),
        },
        {
          id: "admin-events",
          label: "Events",
          icon: CalendarRange,
          onClick: () => router.push("/portal/admin?page=event-management"),
        },
        {
          id: "more",
          label: "More",
          icon: Menu,
          onClick: () => setIsMenuOpen((prev) => !prev),
          isMenu: true,
        },
      ]
    }

    if (isCoordinator && pathname?.startsWith("/portal/coordinator")) {
      return [
        {
          id: "coord-scan",
          label: "Scan",
          icon: Scan,
          onClick: () => router.push("/portal/coordinator?page=scan"),
        },
        {
          id: "coord-registrations",
          label: "Registrations",
          icon: ListChecks,
          onClick: () => router.push("/portal/coordinator?page=registrations"),
        },
        {
          id: "coord-reports",
          label: "Reports",
          icon: FileText,
          onClick: () => router.push("/portal/coordinator?page=reports"),
        },
        {
          id: "coord-attendance",
          label: "Attendance",
          icon: QrCode,
          onClick: () => router.push("/portal/coordinator?page=attendance"),
        },
      ]
    }

    // Default public/user nav with More menu
    return [
      {
        id: "home",
        label: "Home",
        icon: Home,
        onClick: () => handleNavigate("home"),
      },
      {
        id: "events",
        label: "Events",
        icon: CalendarRange,
        onClick: handleEvents,
      },
      {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
        onClick: handleDashboard,
      },
      {
        id: "more",
        label: "More",
        icon: Menu,
        onClick: () => setIsMenuOpen((prev) => !prev),
        isMenu: true,
      },
    ]
  }, [handleDashboard, handleNavigate, handleEvents, isAdmin, isDepartmentAdmin, isCoordinator, pathname, router, user, userData])

  return (
    <div className="md:hidden fixed inset-x-0 bottom-4 px-3 z-50">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-border/70 bg-card/95 shadow-[0_12px_40px_rgba(0,0,0,0.1)] backdrop-blur-lg px-3 py-2">
        <div className="grid grid-cols-4 gap-2">
          {navItems.map((item) => {
            const Icon = item.icon
            // Check if this item is active - handle both direct match and prefixed matches
            const itemIdWithoutPrefix = item.id.replace("admin-", "").replace("coord-", "")
            const isActive = 
              derivedActive === item.id || 
              derivedActive === itemIdWithoutPrefix ||
              // Additional check for events page - check both pageParam and pathname
              (item.id === "admin-events" && pageParam === "events") ||
              (item.id === "events" && (
                pageParam === "events" || 
                pathname?.includes("/events") ||
                (pathname?.startsWith("/public") && searchParams?.get("page") === "events")
              )) ||
              // Additional check for home page
              (item.id === "home" && (!pageParam && (pathname === "/public" || pathname === "/public/")))
            if (item.isMenu) {
              return (
                <div className="relative" ref={sheetRef} key={item.id}>
                  <button
                    className={`${tabBase} ${isMenuOpen ? tabActive : tabInactive}`}
                    onClick={item.onClick}
                    aria-expanded={isMenuOpen}
                    aria-haspopup="menu"
                    aria-label="Open more options"
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>

                  {isMenuOpen && (
                    <div className="absolute bottom-16 right-0 w-44 rounded-2xl border border-border bg-card/95 shadow-xl backdrop-blur-md overflow-hidden">
                      {isAdmin && pathname?.startsWith("/portal/admin") ? (
                        <>
                          <button
                            className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                            onClick={() => {
                              router.push("/portal/admin?page=coordinator-assignment")
                              setIsMenuOpen(false)
                            }}
                          >
                            <UserCheck className="h-4 w-4" />
                            Coordinator Assignment
                          </button>
                          <button
                            className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                            onClick={() => {
                              router.push("/portal/admin?page=qr-verify")
                              setIsMenuOpen(false)
                            }}
                          >
                            <QrCode className="h-4 w-4" />
                            QR Verify
                          </button>
                          <div className="border-t border-border my-1" />
                          <button
                            className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                            onClick={handleProfile}
                          >
                            <User className="h-4 w-4" />
                            Profile
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                            onClick={handleProfile}
                          >
                            <User className="h-4 w-4" />
                            Profile
                          </button>
                          <button
                            className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                            onClick={handleGatepass}
                          >
                            <QrCode className="h-4 w-4" />
                            Gate Pass
                          </button>
                          <button
                            className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                            onClick={() => handleNavigate("contact")}
                          >
                            <Phone className="h-4 w-4" />
                            Contact Us
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            }

            return (
              <button
                key={item.id}
                className={`${tabBase} ${isActive ? tabActive : tabInactive}`}
                onClick={item.onClick}
                aria-label={item.label}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

