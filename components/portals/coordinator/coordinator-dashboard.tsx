"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Users, FileText, Clock } from "lucide-react"

export function CoordinatorDashboard() {
  return (
    <div className="flex-1 py-4 px-3 sm:py-6 sm:px-4 md:py-8 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6 md:space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <Calendar className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-blue-600 flex-shrink-0" />
              <span>Coordinator Portal</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-1 sm:mt-2">
              Welcome to the Coordinator Dashboard. Manage your assigned events and registrations.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="p-4 sm:p-5 md:p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">My Events</p>
                <p className="text-2xl sm:text-3xl font-bold text-foreground">8</p>
              </div>
              <Calendar className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-blue-600 opacity-20 flex-shrink-0 ml-2" />
            </div>
          </Card>
          <Card className="p-4 sm:p-5 md:p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Registrations</p>
                <p className="text-2xl sm:text-3xl font-bold text-foreground">456</p>
              </div>
              <Users className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-purple-600 opacity-20 flex-shrink-0 ml-2" />
            </div>
          </Card>
          <Card className="p-4 sm:p-5 md:p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Active Events</p>
                <p className="text-2xl sm:text-3xl font-bold text-green-600">5</p>
              </div>
              <Calendar className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-green-600 opacity-20 flex-shrink-0 ml-2" />
            </div>
          </Card>
          <Card className="p-4 sm:p-5 md:p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Pending Tasks</p>
                <p className="text-2xl sm:text-3xl font-bold text-orange-600">5</p>
              </div>
              <Clock className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-orange-600 opacity-20 flex-shrink-0 ml-2" />
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-4 sm:p-5 md:p-6">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-3 sm:mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <Button className="h-auto flex-col items-start p-3 sm:p-4 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-left">
              <Calendar className="w-5 h-5 sm:w-6 sm:h-6 mb-2 flex-shrink-0" />
              <span className="font-semibold text-sm sm:text-base">My Events</span>
              <span className="text-xs text-blue-600 mt-1">View assigned events</span>
            </Button>
            <Button className="h-auto flex-col items-start p-3 sm:p-4 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-left">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 mb-2 flex-shrink-0" />
              <span className="font-semibold text-sm sm:text-base">Registrations</span>
              <span className="text-xs text-purple-600 mt-1">View event registrations</span>
            </Button>
            <Button className="h-auto flex-col items-start p-3 sm:p-4 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-left sm:col-span-2 lg:col-span-1">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 mb-2 flex-shrink-0" />
              <span className="font-semibold text-sm sm:text-base">Reports</span>
              <span className="text-xs text-orange-600 mt-1">Generate reports</span>
            </Button>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-4 sm:p-5 md:p-6">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-3 sm:mb-4">Recent Activity</h2>
          <div className="space-y-2 sm:space-y-3">
            <div className="flex items-start gap-2 sm:gap-3 p-2.5 sm:p-3 bg-muted rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 sm:mt-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-foreground break-words">25 new registrations for Tech Hackathon</p>
                <p className="text-xs text-muted-foreground mt-0.5">30 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:gap-3 p-2.5 sm:p-3 bg-muted rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 sm:mt-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-foreground break-words">New registration: Dance Battle</p>
                <p className="text-xs text-muted-foreground mt-0.5">1 hour ago</p>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:gap-3 p-2.5 sm:p-3 bg-muted rounded-lg">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-1.5 sm:mt-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-foreground break-words">Event updated: Cricket Tournament</p>
                <p className="text-xs text-muted-foreground mt-0.5">3 hours ago</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

