"use client"

import { Button } from "@/components/ui/button"
import { Home, LayoutDashboard, User, UserCircle, QrCode } from "lucide-react"
import type { UserPage } from "@/app/portal/user/page"

interface UserPortalNavigationProps {
  activePage: UserPage
  setActivePage: (page: UserPage) => void
}

export function UserPortalNavigation({ activePage, setActivePage }: UserPortalNavigationProps) {
  const navItems = [
    { id: "overview" as UserPage, label: "Overview", icon: Home },
    { id: "dashboard" as UserPage, label: "Dashboard", icon: LayoutDashboard },
    { id: "gatepass" as UserPage, label: "Gate Pass", icon: QrCode },
    { id: "profile" as UserPage, label: "Profile", icon: User },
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




