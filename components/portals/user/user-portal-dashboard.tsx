"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Ticket, Heart, Calendar, Bell, Settings } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import type { UserPage } from "@/app/portal/user/page"

interface UserPortalDashboardProps {
  onNavigate?: (page: UserPage) => void
}

export function UserPortalDashboard({ onNavigate }: UserPortalDashboardProps) {
  const { userData } = useAuth()

  return (
    <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
              <Ticket className="w-10 h-10 text-green-600" />
              User Portal
            </h1>
            <p className="text-muted-foreground mt-2">
              Welcome, {userData?.fullName || userData?.displayName || "User"}! Manage your event registrations and digital passes.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Registered Events</p>
                <p className="text-3xl font-bold text-foreground">5</p>
              </div>
              <Ticket className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Attended Events</p>
                <p className="text-3xl font-bold text-foreground">3</p>
              </div>
              <Calendar className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-foreground mb-4">Recent Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Successfully registered for Tech Hackathon</p>
                <p className="text-xs text-muted-foreground">2 days ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Attended Photography Workshop</p>
                <p className="text-xs text-muted-foreground">5 days ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Added Dance Battle to favorites</p>
                <p className="text-xs text-muted-foreground">1 week ago</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

