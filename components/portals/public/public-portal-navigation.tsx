"use client"

import { Button } from "@/components/ui/button"
import { Home, Calendar, Info, Mail } from "lucide-react"
import type { PublicPage } from "@/app/public/page"

interface PublicPortalNavigationProps {
  activePage: PublicPage
  setActivePage: (page: PublicPage) => void
}

export function PublicPortalNavigation({ activePage, setActivePage }: PublicPortalNavigationProps) {
  const navItems = [
    { id: "home" as PublicPage, label: "Home", icon: Home },
    { id: "events" as PublicPage, label: "Events", icon: Calendar },
    { id: "about" as PublicPage, label: "About", icon: Info },
    { id: "contact" as PublicPage, label: "Contact", icon: Mail },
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




