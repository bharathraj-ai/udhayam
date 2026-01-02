"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, Filter, Calendar, Users, Loader2, Heart, Ticket } from "lucide-react"
import type { Event } from "@prisma/client"
import { useEventData, useFilteredEvents } from "@/contexts/EventDataContext"

import { useSearchParams } from "next/navigation"

export function EventsBrowser() {
  const searchParams = useSearchParams()
  const departmentParam = searchParams.get("department")

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [favorites, setFavorites] = useState<number[]>([])

  // Use shared event data from context instead of fetching independently
  // Now passing department filter from URL
  const { events, loading, error } = useFilteredEvents({
    category: selectedCategory,
    department: departmentParam || "All",
    searchTerm
  })

  const categories = ["All", "Technical", "Cultural", "Sports", "Academic", "Workshop"]

  // Load favorites from API
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const accessToken = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
        let googleId: string | null = null
        if (typeof window !== "undefined") {
          const storedUser = localStorage.getItem("user")
          if (storedUser) {
            try {
              const parsed = JSON.parse(storedUser)
              googleId = parsed?.googleId || null
            } catch {
              googleId = null
            }
          }
        }
        const url = googleId && !accessToken ? `/api/favorites?googleId=${encodeURIComponent(googleId)}` : "/api/favorites"
        const res = await fetch(url, {
          credentials: "include",
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
        })
        if (res.status === 401) return // not logged in; keep empty (expected behavior)
        const data = await res.json()
        if (data?.success && Array.isArray(data.data?.ids)) {
          setFavorites(data.data.ids)
        }
      } catch (err) {
        // Only log errors that aren't authentication-related
        if (err instanceof Error && !err.message.includes('401')) {
          console.error("Error loading favorites", err)
        }
      }
    }
    loadFavorites()
  }, [])

  const isFavorite = (id: number) => favorites.includes(id)

  const toggleFavorite = async (event: Event) => {
    const fav = isFavorite(event.id)
    // optimistic update
    setFavorites((prev) => (fav ? prev.filter((f) => f !== event.id) : [...prev, event.id]))

    try {
      const accessToken = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
      let googleId: string | null = null
      if (typeof window !== "undefined") {
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser)
            googleId = parsed?.googleId || null
          } catch {
            googleId = null
          }
        }
      }
      const baseHeaders: Record<string, string> = accessToken ? { Authorization: `Bearer ${accessToken}` } : {}
      const query = !accessToken && googleId ? `?googleId=${encodeURIComponent(googleId)}` : ""

      if (fav) {
        const res = await fetch(`/api/favorites${query ? `${query}&` : "?"}eventId=${event.id}`, {
          method: "DELETE",
          credentials: "include",
          headers: baseHeaders,
        })
        if (!res.ok) throw new Error("Failed to remove favorite")
      } else {
        const res = await fetch(`/api/favorites${query}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...baseHeaders },
          body: JSON.stringify({ eventId: event.id }),
          credentials: "include",
        })
        if (!res.ok) throw new Error("Failed to save favorite")
      }
    } catch (err) {
      console.error(err)
      // revert on failure
      setFavorites((prev) => (fav ? [...prev, event.id] : prev.filter((f) => f !== event.id)))
      if (fav === false) {
        // if unauthorized, suggest login
        // optionally toast could be used; keeping console log for now
      }
    }
  }

  // Filtering is now handled by useFilteredEvents hook
  const filteredEvents = events

  return (
    <div className="flex-1 py-12 px-4 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-[#c9a227] mb-2 font-decorative tracking-wider">
              {departmentParam ? `${departmentParam} Events` : "Explore Events"}
            </h1>
            <p className="text-[#8b7355]">
              {departmentParam
                ? `Viewing events hosted by the Department of ${departmentParam}`
                : "Discover and register for amazing events at UDHAYAM"
              }
            </p>
          </div>
          <Link href="/public/passes">
            <Button className="btn-magical bg-transparent border-[#c9a227]/40 text-[#c9a227] hover:text-[#d4af37] hover:bg-[#c9a227]/10">
              <Ticket className="w-4 h-4 mr-2" />
              Buy Pass
            </Button>
          </Link>
        </div>

        {/* Search Bar */}
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8b7355] group-focus-within:text-[#c9a227] transition-colors" />
          <Input
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 py-6 text-base bg-[rgba(13,19,33,0.6)] border-[#c9a227]/20 text-[#d4c5a9] placeholder:text-[#8b7355] focus-visible:ring-[#c9a227]/50 focus-visible:border-[#c9a227] backdrop-blur-sm transition-all"
          />
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 flex-wrap scrollbar-thin scrollbar-thumb-[#c9a227]/20">
          {categories.map((category) => (
            <Button
              key={category}
              onClick={() => setSelectedCategory(category)}
              variant="outline"
              className={`
                transition-all duration-300 border-[#c9a227]/20 
                ${selectedCategory === category
                  ? "bg-[#c9a227]/20 text-[#d4af37] border-[#c9a227]"
                  : "bg-[rgba(13,19,33,0.4)] text-[#8b7355] hover:text-[#c9a227] hover:bg-[#c9a227]/10"
                }
              `}
            >
              <Filter className="w-4 h-4 mr-2" />
              {category}
            </Button>
          ))}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="col-span-full py-12 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#c9a227] mx-auto mb-4" />
            <p className="text-[#8b7355]">Loading events...</p>
          </div>
        ) : error ? (
          <div className="col-span-full py-12 text-center">
            <p className="text-red-400 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline" className="border-red-500/50 text-red-400 hover:bg-red-950/30">
              Retry
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.length === 0 ? (
              <div className="col-span-full py-12 text-center">
                <p className="text-[#8b7355] text-lg">
                  {searchTerm || selectedCategory !== "All"
                    ? "No events found matching your search"
                    : "No events available at the moment"}
                </p>
              </div>
            ) : (
              filteredEvents.map((event) => {
                const eventImage = event.image || event.heroImage || "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg"
                const feeDisplay = Number(event.fee) === 0 ? "Free" : `₹${Number(event.fee)}`

                return (
                  <Link key={event.id.toString()} href={`/public/events/${event.id}`}>
                    <Card className="overflow-hidden hover:shadow-[0_0_30px_rgba(201,162,39,0.15)] transition-all duration-300 h-full group cursor-pointer relative bg-[rgba(13,19,33,0.7)] border-[#c9a227]/20 backdrop-blur-sm">
                      <div className="aspect-video overflow-hidden relative border-b border-[#c9a227]/10">
                        <img
                          src={eventImage}
                          alt={event.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-[#050508] to-transparent opacity-60"></div>
                        <div className="absolute top-3 left-3 bg-[#0d1321]/90 border border-[#c9a227]/30 text-[#d4af37] px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md shadow-[0_0_10px_rgba(201,162,39,0.2)]">
                          {event.category}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault()
                            toggleFavorite(event)
                          }}
                          aria-label={isFavorite(event.id) ? "Remove from favorites" : "Add to favorites"}
                          className="absolute top-3 right-3 z-20 rounded-full bg-[#0d1321]/80 backdrop-blur p-2 text-[#8b7355] hover:text-[#c9a227] hover:bg-[#c9a227]/10 border border-[#c9a227]/20 transition-all duration-300"
                        >
                          <Heart
                            className="w-5 h-5"
                            fill={isFavorite(event.id) ? "#c9a227" : "none"}
                            strokeWidth={1.8}
                          />
                        </button>
                      </div>
                      <div className="p-6 space-y-4">
                        <div>
                          <h3 className="text-xl font-bold text-[#d4c5a9] group-hover:text-[#c9a227] transition-colors line-clamp-2 font-decorative tracking-wide">{event.name}</h3>
                          <p className="text-sm text-[#8b7355] mt-1 line-clamp-2">
                            {event.description}
                          </p>
                        </div>
                        <div className="space-y-2 text-sm border-t border-[#c9a227]/10 pt-4">
                          <div className="flex items-center gap-2 text-[#8b7355]">
                            <Calendar className="w-4 h-4 text-[#c9a227]/70" />
                            {event.date} • {event.time}
                          </div>
                          {event.location && (
                            <div className="flex items-center gap-2 text-[#8b7355]">
                              <span className="text-xs text-[#c9a227]/70">📍</span>
                              <span className="line-clamp-1">{event.location}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-[#8b7355]">
                            <Users className="w-4 h-4 text-[#c9a227]/70" />
                            {event.participants || 0}/{event.capacity} participants
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-[#c9a227]/10">
                          <span className="font-bold text-[#d4af37] text-lg">{feeDisplay}</span>
                          <Button size="sm" className="bg-[#c9a227]/10 hover:bg-[#c9a227]/20 text-[#c9a227] border border-[#c9a227]/30">
                            Register
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </Link>
                )
              })
            )}
          </div>
        )}
      </div>
    </div>
  )
}
