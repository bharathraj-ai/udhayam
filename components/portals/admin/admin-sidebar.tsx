"use client"

import { Button } from "@/components/ui/button"
import { Home, LayoutDashboard, Calendar, UserCheck, QrCode, User } from "lucide-react"
import type { AdminPage } from "@/app/portal/admin/page"

interface AdminSidebarProps {
  activePage: AdminPage
  setActivePage: (page: AdminPage) => void
  role?: string
}

export function AdminSidebar({ activePage, setActivePage, role }: AdminSidebarProps) {

  const isDepartmentAdmin = role === "department_admin"
  const portalTitle = isDepartmentAdmin ? "Department Admin Portal" : "Admin Portal"

  const navItems = isDepartmentAdmin ? [
    { id: "dashboard" as AdminPage, label: "Dashboard", icon: LayoutDashboard },
    { id: "events" as AdminPage, label: "Events", icon: Calendar },
    { id: "coordinator-assignment" as AdminPage, label: "Coordinator Assignment", icon: UserCheck },
    { id: "qr-verify" as AdminPage, label: "QR Verify", icon: QrCode },
    { id: "profile" as AdminPage, label: "Profile", icon: User },
  ] : [
    { id: "overview" as AdminPage, label: "Overview", icon: Home },
    { id: "dashboard" as AdminPage, label: "Dashboard", icon: LayoutDashboard },
    { id: "event-management" as AdminPage, label: "Event Management", icon: Calendar },
    { id: "qr-verify" as AdminPage, label: "QR Verify", icon: QrCode },
    { id: "profile" as AdminPage, label: "Profile", icon: User },
  ]

  return (
    <>
      {/* Mobile menu button hidden - using mobile bottom nav instead */}
      
      {/* Sidebar - hidden on mobile, visible on desktop */}
      <aside className="hidden md:block sticky top-0 left-0 h-screen w-64 bg-background border-r border-border z-40">
        <div className="p-6">
          <h2 className="text-xl font-bold text-foreground mb-6">{portalTitle}</h2>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activePage === item.id
              return (
                <Button
                  key={item.id}
                  variant={isActive ? "default" : "ghost"}
                  onClick={() => setActivePage(item.id)}
                  className={`w-full justify-start gap-3 ${
                    isActive
                      ? "bg-purple-600 hover:bg-purple-700 text-white"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Button>
              )
            })}
          </nav>
        </div>
      </aside>
    </>
  )
}

