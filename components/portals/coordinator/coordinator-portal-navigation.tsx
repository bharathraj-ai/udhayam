"use client"

import { Button } from "@/components/ui/button"
import { QrCode, Scan, ListChecks, FileText } from "lucide-react"
import type { CoordinatorPage } from "@/app/portal/coordinator/page"

interface CoordinatorPortalNavigationProps {
  activePage: CoordinatorPage
  setActivePage: (page: CoordinatorPage) => void
}

export function CoordinatorPortalNavigation({ activePage, setActivePage }: CoordinatorPortalNavigationProps) {
  const navItems = [
    { id: "scan" as CoordinatorPage, label: "Scan", icon: Scan },
    { id: "registrations" as CoordinatorPage, label: "My Registrations", icon: ListChecks },
    { id: "reports" as CoordinatorPage, label: "Reports", icon: FileText },
    { id: "attendance" as CoordinatorPage, label: "Attendance QR", icon: QrCode },
  ]

  return (
    <div className="sticky top-16 z-40 bg-background border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
        <div className="flex items-center gap-2 overflow-x-auto py-3">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id
            return (
              <Button
                key={item.id}
                variant={isActive ? "default" : "ghost"}
                onClick={() => setActivePage(item.id)}
                className={`flex items-center gap-2 ${
                  isActive
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  )
}




