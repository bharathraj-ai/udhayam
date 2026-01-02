"use client"

import { Button } from "@/components/ui/button"
import { Home, QrCode } from "lucide-react"
import type { SuperAdminPage } from "@/types/superadmin"

interface SuperAdminPortalNavigationProps {
  activePage: SuperAdminPage
  setActivePage: (page: SuperAdminPage) => void
}

export function SuperAdminPortalNavigation({ activePage, setActivePage }: SuperAdminPortalNavigationProps) {
  const navItems = [
    { id: "overview" as SuperAdminPage, label: "Overview", icon: Home },
    { id: "qr-verify" as SuperAdminPage, label: "QR Verify", icon: QrCode },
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
                className={`flex items-center gap-2 ${isActive
                    ? "bg-red-600 hover:bg-red-700 text-white"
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




