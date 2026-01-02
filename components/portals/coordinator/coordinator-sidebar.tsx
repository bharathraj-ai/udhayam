"use client"

import { Button } from "@/components/ui/button"
import { Globe, QrCode, Scan, ListChecks, FileText } from "lucide-react"
import Link from "next/link"
import type { CoordinatorPage } from "@/app/portal/coordinator/page"

interface CoordinatorSidebarProps {
  activePage: CoordinatorPage
  setActivePage: (page: CoordinatorPage) => void
}

export function CoordinatorSidebar({ activePage, setActivePage }: CoordinatorSidebarProps) {
  const navItems = [
    { id: "scan" as CoordinatorPage, label: "Scan", icon: Scan },
    { id: "registrations" as CoordinatorPage, label: "My Registrations", icon: ListChecks },
    { id: "reports" as CoordinatorPage, label: "Reports", icon: FileText },
    { id: "attendance" as CoordinatorPage, label: "Attendance QR", icon: QrCode },
  ]

  return (
    <aside className="w-64 min-h-screen bg-background border-r border-border sticky top-0">
      <div className="p-6">
        <h2 className="text-xl font-bold text-foreground mb-6">Coordinator Portal</h2>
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
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Button>
            )
          })}
          <div className="pt-4 mt-4 border-t border-border">
            <Link href="/public">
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

