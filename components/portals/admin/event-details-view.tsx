"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { X, Calendar, MapPin, Users, DollarSign, Phone, User } from "lucide-react"
import type { Event } from "@prisma/client"

interface EventDetailsViewProps {
  eventId: number
  onClose: () => void
}

export function EventDetailsView({ eventId, onClose }: EventDetailsViewProps) {
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(`/api/events/${eventId}`, {
          credentials: "include"
        })
        const data = await response.json()
        if (data.success) {
          setEvent(data.data)
        }
      } catch (error) {
        console.error("Error fetching event:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEvent()
  }, [eventId])

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-3xl p-6">
          <p className="text-center text-muted-foreground">Loading event details...</p>
        </Card>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-3xl p-6">
          <p className="text-center text-muted-foreground">Event not found</p>
          <Button onClick={onClose} className="mt-4 mx-auto block">Close</Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Event Details</h2>
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Event Image */}
            {event.image && (
              <div className="aspect-video rounded-lg overflow-hidden">
                <img src={event.image} alt={event.name} className="w-full h-full object-cover" />
              </div>
            )}

            {/* Event Name & Category */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xl font-bold text-foreground">{event.name}</h3>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600">
                  {event.category}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  event.status === "Active" ? "bg-green-50 text-green-600" :
                  event.status === "Scheduled" ? "bg-yellow-50 text-yellow-600" :
                  event.status === "Completed" ? "bg-gray-50 text-gray-600" :
                  "bg-red-50 text-red-600"
                }`}>
                  {event.status}
                </span>
              </div>
              <p className="text-muted-foreground">{event.description}</p>
            </div>

            {/* Event Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">Date & Time</p>
                    <p className="font-medium text-foreground">{event.date}</p>
                    <p className="text-sm text-muted-foreground">{event.time}</p>
                  </div>
                </div>
              </Card>

              {event.location && (
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs text-muted-foreground">Location</p>
                      <p className="font-medium text-foreground">{event.location}</p>
                    </div>
                  </div>
                </Card>
              )}

              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">Participants</p>
                    <p className="font-medium text-foreground">
                      {event.participants || 0} / {event.capacity}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">Registration Fee</p>
                    <p className="font-medium text-foreground">
                      {Number(event.fee) === 0 ? "Free" : `₹${event.fee}`}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Participation Type */}
            <Card className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Participation Type</p>
              <p className="font-medium text-foreground">
                {event.participationType}
                {event.participationType === "Team" && event.minTeamMembers && event.maxTeamMembers && (
                  <span className="text-sm text-muted-foreground ml-2">
                    ({event.minTeamMembers}-{event.maxTeamMembers} members)
                  </span>
                )}
              </p>
            </Card>

            {/* Coordinator Info */}
            {((event as any).coordinatorName || (event as any).coordinatorPhone) && (
              <Card className="p-4 bg-blue-50/50">
                <h4 className="font-semibold text-foreground mb-3">Event Coordinator</h4>
                <div className="space-y-2">
                  {(event as any).coordinatorName && (
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-muted-foreground">Name:</span>
                      <span className="text-sm font-medium text-foreground">{(event as any).coordinatorName}</span>
                    </div>
                  )}
                  {(event as any).coordinatorPhone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-muted-foreground">Phone:</span>
                      <span className="text-sm font-medium text-foreground">{(event as any).coordinatorPhone}</span>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-border">
            <Button onClick={onClose} className="w-full">Close</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
