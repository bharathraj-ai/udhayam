"use client"

import { Button } from "@/components/ui/button"
import { Home, LayoutDashboard, User, Globe, QrCode, CalendarDays } from "lucide-react"
import Link from "next/link"
import type { UserPage } from "@/app/portal/user/page"

interface UserSidebarProps {
  activePage: UserPage
  setActivePage: (page: UserPage) => void
  className?: string
}

export function UserSidebar({ activePage, setActivePage, className }: UserSidebarProps) {
  const navItems = [
    { id: "events-link", label: "Events", icon: CalendarDays, href: "/public/events" },
    { id: "dashboard" as UserPage, label: "Dashboard", icon: LayoutDashboard },
    { id: "gatepass" as UserPage, label: "Gate Pass", icon: QrCode },
    { id: "profile" as UserPage, label: "Profile", icon: User },
  ]

  return (
    <aside className={`w-64 min-h-screen bg-transparent sticky top-0 ${className || ""}`}>
      <div className="p-6">
        <h2 className="text-xl font-bold text-[#c9a227] tracking-wider mb-6">User Portal</h2>
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon as any
            const isActive = activePage === item.id

            if (item.href) {
              return (
                <Button
                  key={item.id}
                  asChild
                  variant="ghost"
                  className="w-full justify-start gap-3 text-[#d4c5a9] hover:bg-[rgba(201,162,39,0.1)] hover:text-[#c9a227]"
                >
                  <Link href={item.href}>
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                </Button>
              )
            }

            return (
              <Button
                key={item.id}
                variant="ghost"
                onClick={() => setActivePage(item.id as UserPage)}
                className={`w-full justify-start gap-3 transition-all duration-300 ${isActive
                  ? "bg-[rgba(201,162,39,0.15)] text-[#c9a227] border border-[rgba(201,162,39,0.4)] shadow-[0_0_15px_rgba(201,162,39,0.1)] backdrop-blur-sm"
                  : "text-[#d4c5a9] hover:bg-[rgba(201,162,39,0.05)] hover:text-[#c9a227]"
                  }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Button>
            )
          })}
          <div className="pt-4 mt-4 border-t border-[rgba(201,162,39,0.2)]">
            <Button asChild variant="ghost" className="w-full justify-start gap-3 text-[#d4c5a9] hover:bg-[rgba(201,162,39,0.1)] hover:text-[#c9a227]">
              <Link href="/public">
                <Globe className="w-5 h-5" />
                <span>Public Portal</span>
              </Link>
            </Button>
          </div>
        </nav>
      </div>
    </aside>
  )
}

