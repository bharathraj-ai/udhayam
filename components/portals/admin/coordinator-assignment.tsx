"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, Loader2, Save, X } from "lucide-react"
import type { Event } from "@prisma/client"

interface EventWithCoordinator extends Event {
}

export function CoordinatorAssignment() {
  const [events, setEvents] = useState<EventWithCoordinator[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [editingEvent, setEditingEvent] = useState<number | null>(null)
  const [coordinatorData, setCoordinatorData] = useState({ name: "", phone: "" })
  const [saving, setSaving] = useState(false)

  const fetchEvents = async () => {
    try {
      setLoading(true)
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

  useEffect(() => {
    fetchEvents()
  }, [])

  const filteredEvents = events.filter(event =>
    event.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleEdit = (event: EventWithCoordinator) => {
    setEditingEvent(event.id)
    setCoordinatorData({
      name: event.coordinatorName || "",
      phone: event.coordinatorPhone || ""
    })
  }

  const handleCancel = () => {
    setEditingEvent(null)
    setCoordinatorData({ name: "", phone: "" })
  }

  const handleSave = async (eventId: number) => {
    try {
      setSaving(true)
      const response = await fetch("/api/events/coordinator", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id: eventId,
          coordinatorName: coordinatorData.name,
          coordinatorPhone: coordinatorData.phone
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || "Failed to update coordinator")
        return
      }

      setEvents(prevEvents =>
        prevEvents.map(e =>
          e.id === eventId
            ? { ...e, coordinatorName: coordinatorData.name, coordinatorPhone: coordinatorData.phone }
            : e
        )
      )
      setEditingEvent(null)
      setCoordinatorData({ name: "", phone: "" })
    } catch (error) {
      console.error("Error updating coordinator:", error)
      alert("An error occurred")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Coordinator Assignment</h1>
        <p className="text-muted-foreground">Assign coordinator details to events</p>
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
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {event.date} • {event.time}
                    </p>

                    {editingEvent === event.id ? (
                      <div className="grid md:grid-cols-2 gap-3 mt-3">
                        <div>
                          <label className="block text-xs font-medium text-foreground mb-1">
                            Coordinator Name
                          </label>
                          <Input
                            type="text"
                            value={coordinatorData.name}
                            onChange={(e) => setCoordinatorData({ ...coordinatorData, name: e.target.value })}
                            placeholder="John Doe"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-foreground mb-1">
                            Coordinator Phone
                          </label>
                          <Input
                            type="tel"
                            value={coordinatorData.phone}
                            onChange={(e) => setCoordinatorData({ ...coordinatorData, phone: e.target.value })}
                            placeholder="+91 9876543210"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="grid md:grid-cols-2 gap-3 mt-3 text-sm">
                        <div>
                          <span className="text-muted-foreground">Coordinator: </span>
                          <span className="text-foreground font-medium">
                            {event.coordinatorName || "Not assigned"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Phone: </span>
                          <span className="text-foreground font-medium">
                            {event.coordinatorPhone || "Not assigned"}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {editingEvent === event.id ? (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleSave(event.id)}
                          disabled={saving}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancel}
                          disabled={saving}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(event)}
                      >
                        Assign
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  )
}
