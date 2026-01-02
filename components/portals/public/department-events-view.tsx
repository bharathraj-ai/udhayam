"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Users, Calendar, Edit2, Loader2 } from "lucide-react"
import type { Event } from "@prisma/client"

interface EventWithRegistrations extends Event {
  registrationCount: number
}

export function DepartmentEventsView() {
  const { userData } = useAuth()
  const [events, setEvents] = useState<EventWithRegistrations[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [editingEventId, setEditingEventId] = useState<number | null>(null)
  const [editFormData, setEditFormData] = useState<Partial<Event>>({})

  useEffect(() => {
    const fetchDepartmentEvents = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem("accessToken")
        if (!token) {
          setLoading(false)
          return
        }

        // Fetch all events
        const eventsResponse = await fetch("/api/events?limit=100", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const eventsData = await eventsResponse.json()

        if (!eventsData.success) {
          console.error("Failed to fetch events")
          setLoading(false)
          return
        }

        // Filter events by user's department - match category with department
        const userDepartment = userData?.department
        const departmentEvents = userDepartment
          ? eventsData.data.filter((event: Event) => {
            // Match event category with department name
            // e.g., if department is "Technical", show events with category "Technical"
            return event.category === userDepartment
          })
          : []

        // Fetch registration counts for each event
        const eventsWithCounts = await Promise.all(
          departmentEvents.map(async (event: Event) => {
            try {
              const regResponse = await fetch(`/api/registrations?eventId=${event.id}`, {
                headers: { Authorization: `Bearer ${token}` },
              })
              const regData = await regResponse.json()
              return {
                ...event,
                registrationCount: regData.success ? (regData.total || 0) : 0,
              }
            } catch (error) {
              console.error(`Error fetching registrations for event ${event.id}:`, error)
              return {
                ...event,
                registrationCount: 0,
              }
            }
          })
        )

        setEvents(eventsWithCounts)
      } catch (error) {
        console.error("Error fetching department events:", error)
      } finally {
        setLoading(false)
      }
    }

    if (userData?.department) {
      fetchDepartmentEvents()
    } else {
      setLoading(false)
    }
  }, [userData])

  const handleEdit = (event: EventWithRegistrations) => {
    setEditingEventId(event.id)
    setEditFormData({
      name: event.name,
      description: event.description,
      date: event.date,
      time: event.time,
      location: event.location || "",
      fee: event.fee,
      capacity: event.capacity,
    })
  }

  const handleSave = async (eventId: number) => {
    try {
      setLoading(true)
      const token = localStorage.getItem("accessToken")
      if (!token) {
        alert("Authentication token missing. Please log in again.")
        setLoading(false)
        return
      }

      const response = await fetch(`/api/events/${eventId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editFormData),
      })

      const data = await response.json()
      if (data.success) {
        // Update the event in the list
        setEvents((prev) =>
          prev.map((e) => (e.id === eventId ? { ...e, ...editFormData as Event } : e))
        )
        setEditingEventId(null)
        setEditFormData({})
      } else {
        alert("Failed to update event: " + (data.error || "Unknown error"))
      }
    } catch (error) {
      console.error("Error updating event:", error)
      alert("Failed to update event")
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setEditingEventId(null)
    setEditFormData({})
  }

  const filteredEvents = events.filter(
    (event) =>
      event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {userData?.department || "Department"} Events
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage and view events for your department
          </p>
        </div>

        {/* Search */}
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

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">
              {searchTerm ? "No events found matching your search." : "No events found for your department."}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEvents.map((event) => (
              <Card key={event.id} className="p-4 sm:p-6 flex flex-col">
                {editingEventId === event.id ? (
                  // Edit Mode
                  <div className="space-y-4">
                    <Input
                      placeholder="Event Name"
                      value={editFormData.name || ""}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, name: e.target.value })
                      }
                    />
                    <textarea
                      className="w-full p-2 border rounded-md resize-none"
                      rows={3}
                      placeholder="Description"
                      value={editFormData.description || ""}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, description: e.target.value })
                      }
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="Date"
                        value={editFormData.date || ""}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, date: e.target.value })
                        }
                      />
                      <Input
                        placeholder="Time"
                        value={editFormData.time || ""}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, time: e.target.value })
                        }
                      />
                    </div>
                    <Input
                      placeholder="Location"
                      value={editFormData.location || ""}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, location: e.target.value })
                      }
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="number"
                        placeholder="Fee"
                        value={editFormData.fee?.toString() || ""}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            fee: (parseFloat(e.target.value) || 0) as any,
                          })
                        }
                      />
                      <Input
                        type="number"
                        placeholder="Capacity"
                        value={editFormData.capacity?.toString() || ""}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            capacity: parseInt(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleSave(event.id)}
                        className="flex-1"
                        size="sm"
                      >
                        Save
                      </Button>
                      <Button
                        onClick={handleCancel}
                        variant="outline"
                        className="flex-1"
                        size="sm"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-lg text-foreground flex-1">
                          {event.name}
                        </h3>
                        <Badge
                          variant={
                            event.status === "Active"
                              ? "default"
                              : event.status === "Scheduled"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {event.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {event.description}
                      </p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {event.date} • {event.time}
                          </span>
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>📍</span>
                            <span>{event.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-blue-600" />
                          <span className="font-semibold text-foreground">
                            {event.registrationCount} registered
                          </span>
                          <span className="text-muted-foreground">
                            / {event.capacity} capacity
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{event.category}</Badge>
                          <span className="text-sm font-semibold text-foreground">
                            {Number(event.fee) === 0 ? "Free" : `₹${event.fee}`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleEdit(event)}
                      variant="outline"
                      className="w-full"
                      size="sm"
                    >
                      <Edit2 className="w-4 h-4 mr-2" />
                      Edit Event
                    </Button>
                  </>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

