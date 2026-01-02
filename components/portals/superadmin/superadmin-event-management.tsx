"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Search, Filter, Edit, Trash2, Eye, MoreHorizontal, Loader2 } from "lucide-react"
import { EventForm } from "@/components/portals/admin/event-form"
import type { Event } from "@prisma/client"

interface EventWithCreator extends Event {
  creator?: { id: number; fullName: string; email: string }
  updater?: { id: number; fullName: string; email: string }
}

export function SuperAdminEventManagement() {
  const [events, setEvents] = useState<EventWithCreator[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedStatus, setSelectedStatus] = useState("All")
  const [showForm, setShowForm] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventWithCreator | null>(null)
  const [selectedEvents, setSelectedEvents] = useState<number[]>([])
  const [bulkLoading, setBulkLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const categories = ["All", "Technical", "Cultural", "Sports", "Academic", "Workshop"]
  const statuses = ["All", "Scheduled", "Active", "Completed", "Cancelled"]

  const fetchEvents = async (page = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        includeDeleted: "false"
      })
      
      if (selectedCategory !== "All") params.append("category", selectedCategory)
      if (selectedStatus !== "All") params.append("status", selectedStatus)

      const response = await fetch(`/api/events?${params}`, {
        credentials: "include"
      })
      const data = await response.json()
      
      if (data.success) {
        setEvents(data.data)
        setTotalPages(data.pagination.pages)
        setCurrentPage(data.pagination.page)
      }
    } catch (error) {
      console.error("Error fetching events:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [selectedCategory, selectedStatus])

  const filteredEvents = events.filter(event =>
    event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCreateEvent = () => {
    setEditingEvent(null)
    setShowForm(true)
  }

  const handleEditEvent = (event: EventWithCreator) => {
    setEditingEvent(event)
    setShowForm(true)
  }

  const handleDeleteEvent = async (eventId: number) => {
    if (!confirm("Are you sure you want to delete this event?")) return

    try {
      const response = await fetch(`/api/events?id=${eventId}`, {
        method: "DELETE",
        credentials: "include"
      })
      
      if (response.ok) {
        fetchEvents(currentPage)
      }
    } catch (error) {
      console.error("Error deleting event:", error)
    }
  }

  const handleBulkAction = async (action: string) => {
    if (selectedEvents.length === 0) return

    setBulkLoading(true)
    try {
      const response = await fetch("/api/events/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          action,
          eventIds: selectedEvents,
          data: action === "updateStatus" ? { status: "Cancelled" } : undefined
        })
      })

      if (response.ok) {
        setSelectedEvents([])
        fetchEvents(currentPage)
      }
    } catch (error) {
      console.error("Error performing bulk action:", error)
    } finally {
      setBulkLoading(false)
    }
  }

  const toggleEventSelection = (eventId: number) => {
    setSelectedEvents(prev =>
      prev.includes(eventId)
        ? prev.filter(id => id !== eventId)
        : [...prev, eventId]
    )
  }

  const selectAllEvents = () => {
    setSelectedEvents(
      selectedEvents.length === filteredEvents.length
        ? []
        : filteredEvents.map(event => event.id)
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Event Management</h1>
          <p className="text-muted-foreground">Manage all platform events</p>
        </div>
        <Button onClick={handleCreateEvent} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Create Event
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
          >
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedEvents.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {selectedEvents.length} event(s) selected
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkAction("delete")}
              disabled={bulkLoading}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Selected
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkAction("updateStatus")}
              disabled={bulkLoading}
            >
              Cancel Selected
            </Button>
          </div>
        </Card>
      )}

      {/* Events Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border">
              <tr>
                <th className="text-left p-4">
                  <input
                    type="checkbox"
                    checked={selectedEvents.length === filteredEvents.length && filteredEvents.length > 0}
                    onChange={selectAllEvents}
                    className="w-4 h-4"
                  />
                </th>
                <th className="text-left p-4 font-medium text-foreground">Event</th>
                <th className="text-left p-4 font-medium text-foreground">Category</th>
                <th className="text-left p-4 font-medium text-foreground">Date</th>
                <th className="text-left p-4 font-medium text-foreground">Status</th>
                <th className="text-left p-4 font-medium text-foreground">Participants</th>
                <th className="text-left p-4 font-medium text-foreground">Created By</th>
                <th className="text-left p-4 font-medium text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center p-8">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    <p className="text-muted-foreground">Loading events...</p>
                  </td>
                </tr>
              ) : filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center p-8">
                    <p className="text-muted-foreground">No events found</p>
                  </td>
                </tr>
              ) : (
                filteredEvents.map((event) => (
                  <tr key={event.id} className="border-b border-border hover:bg-muted/50">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedEvents.includes(event.id)}
                        onChange={() => toggleEventSelection(event.id)}
                        className="w-4 h-4"
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={event.image || "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg"}
                          alt={event.name}
                          className="w-10 h-10 rounded object-cover"
                        />
                        <div>
                          <p className="font-medium text-foreground">{event.name}</p>
                          <p className="text-sm text-muted-foreground">₹{event.fee.toString()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {event.category}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-foreground">{event.date}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        event.status === "Active" ? "bg-green-100 text-green-800" :
                        event.status === "Scheduled" ? "bg-yellow-100 text-yellow-800" :
                        event.status === "Completed" ? "bg-gray-100 text-gray-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {event.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-foreground">
                      {event.participants}/{event.capacity}
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {event.creator?.fullName || "Unknown"}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditEvent(event)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchEvents(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchEvents(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Event Form Modal */}
      {showForm && (
        <EventForm
          event={editingEvent}
          onClose={() => {
            setShowForm(false)
            setEditingEvent(null)
          }}
          onSuccess={() => fetchEvents(currentPage)}
        />
      )}
    </div>
  )
}