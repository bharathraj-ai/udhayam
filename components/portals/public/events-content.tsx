"use client"

import { useAuth } from "@/contexts/AuthContext"
import { EventsBrowser } from "@/components/portals/public/events-browser"

export function EventsContent() {
  // Always show all events for users (student_user role)
  // This allows users to see and register for all events in the database
  return (
    <div className="min-h-screen">
      <EventsBrowser />
    </div>
  )
}

