"use client"

import { Button } from "@/components/ui/button"
import { Home, Globe, Users, Building2, Calendar, QrCode } from "lucide-react"
import Link from "next/link"
import type { SuperAdminPage } from "@/types/superadmin"

interface SuperAdminSidebarProps {
  activePage: SuperAdminPage
  setActivePage: (page: SuperAdminPage) => void
  className?: string
}

export function SuperAdminSidebar({ activePage, setActivePage, className }: SuperAdminSidebarProps) {
  const navItems = [
    { id: "overview" as SuperAdminPage, label: "Overview", icon: Home },
    { id: "user-management" as SuperAdminPage, label: "User Management", icon: Users },
    { id: "department-management" as SuperAdminPage, label: "Department Management", icon: Building2 },
    { id: "event-management" as SuperAdminPage, label: "Event Management", icon: Calendar },
    { id: "qr-verify" as SuperAdminPage, label: "QR Verify", icon: QrCode },
  ]

  return (
    <aside className={`w-64 min-h-screen bg-background border-r border-border sticky top-0 ${className || ""}`}>
      <div className="p-6">
        <h2 className="text-xl font-bold text-foreground mb-6">Super Admin Portal</h2>
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id
            return (
              <Button
                key={item.id}
                variant={isActive ? "default" : "ghost"}
                onClick={() => setActivePage(item.id)}
                className={`w-full justify-start gap-3 ${isActive
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "text-foreground hover:bg-muted"
                  }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Button>
            )
          })}
          <div className="pt-4 mt-4 border-t border-border">
            <Link href="/public?skipIntro=true">
              <Button variant="ghost" className="w-full justify-start gap-3 text-foreground hover:bg-muted">
                <Globe className="w-5 h-5" />
                <span>Public Portal</span>
              </Button>
            </Link>
          </div>
        </nav>
      </div>
    </aside>
  )
}

