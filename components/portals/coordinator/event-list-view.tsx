"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, Loader2 } from "lucide-react"
import { EventDetailsView } from "@/components/portals/admin/event-details-view"
import type { Event } from "@prisma/client"

interface EventListViewProps {
  title?: string
  description?: string
}

export function EventListView({ title = "Events", description = "View all event details" }: EventListViewProps) {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null)

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch("/api/events?limit=100", {
          credentials: "include"
        })
        const data = await response.json()
        if (data.success) {
          setEvents(data.data)
        }
      } catch (error) {
        console.error("Error fetching events:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  const filteredEvents = events.filter(event =>
    event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </Card>

      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading events...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEvents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No events found</p>
            </div>
          ) : (
            filteredEvents.map((event) => (
              <Card key={event.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-foreground">{event.name}</h3>
                      <span className="px-2 py-1 rounded text-xs bg-blue-50 text-blue-600">
                        {event.category}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        event.status === "Active" ? "bg-green-50 text-green-600" :
                        event.status === "Scheduled" ? "bg-yellow-50 text-yellow-600" :
                        event.status === "Completed" ? "bg-gray-50 text-gray-600" :
                        "bg-red-50 text-red-600"
                      }`}>
                        {event.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {event.date} • {event.time}
                    </p>
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <span>{event.participants || 0}/{event.capacity} participants</span>
                      <span>{Number(event.fee) === 0 ? "Free" : `₹${event.fee}`}</span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedEventId(event.id)}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {selectedEventId && (
        <EventDetailsView eventId={selectedEventId} onClose={() => setSelectedEventId(null)} />
      )}
    </div>
  )
}
