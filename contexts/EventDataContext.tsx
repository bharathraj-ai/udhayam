"use client"

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react"
import type { Event } from "@prisma/client"

interface EventDataContextType {
    events: Event[]
    loading: boolean
    error: string | null
    refetch: () => Promise<void>
    lastFetched: number | null
}

const EventDataContext = createContext<EventDataContextType | undefined>(undefined)

// Cache TTL in milliseconds (5 minutes, matching server-side cache)
const CACHE_TTL = 5 * 60 * 1000

interface EventDataProviderProps {
    children: ReactNode
}

export function EventDataProvider({ children }: EventDataProviderProps) {
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [lastFetched, setLastFetched] = useState<number | null>(null)

    const fetchEvents = useCallback(async (force = false) => {
        // Skip if we have fresh data (within TTL) and not forcing refresh
        if (!force && lastFetched && Date.now() - lastFetched < CACHE_TTL && events.length > 0) {
            console.log("[EventDataContext] Using cached events")
            return
        }

        try {
            console.log("[EventDataContext] Prefetching events...")
            setLoading(true)
            setError(null)

            const response = await fetch("/api/events?status=Scheduled&limit=1000")

            if (!response.ok) {
                throw new Error(`Failed to fetch events: ${response.status}`)
            }

            const data = await response.json()

            if (data.success && Array.isArray(data.data)) {
                setEvents(data.data)
                setLastFetched(Date.now())
                console.log(`[EventDataContext] Prefetched ${data.data.length} events`)
            } else {
                throw new Error("Invalid response format")
            }
        } catch (err) {
            console.error("[EventDataContext] Error fetching events:", err)
            setError(err instanceof Error ? err.message : "Failed to load events")
        } finally {
            setLoading(false)
        }
    }, [lastFetched, events.length])

    // Prefetch on mount
    useEffect(() => {
        fetchEvents()
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    const refetch = useCallback(async () => {
        await fetchEvents(true)
    }, [fetchEvents])

    return (
        <EventDataContext.Provider value={{ events, loading, error, refetch, lastFetched }}>
            {children}
        </EventDataContext.Provider>
    )
}

export function useEventData() {
    const context = useContext(EventDataContext)
    if (context === undefined) {
        throw new Error("useEventData must be used within an EventDataProvider")
    }
    return context
}

// Hook for filtered events (e.g., by category, day)
export function useFilteredEvents(options?: {
    category?: string
    department?: string
    day?: number
    searchTerm?: string
}) {
    const { events, loading, error, refetch, lastFetched } = useEventData()

    const filteredEvents = React.useMemo(() => {
        let result = [...events]

        if (options?.category && options.category !== "All") {
            result = result.filter(e => e.category === options.category)
        }

        if (options?.department && options.department !== "All") {
            // Cast to any as TypeScript might lag in picking up Prisma schema changes
            result = result.filter(e => (e as any).department === options.department)
        }

        if (options?.day) {
            result = result.filter(e => (e as any).day === options.day)
        }

        if (options?.searchTerm) {
            const term = options.searchTerm.toLowerCase()
            result = result.filter(e =>
                e.name.toLowerCase().includes(term) ||
                e.description?.toLowerCase().includes(term)
            )
        }

        return result
    }, [events, options?.category, options?.day, options?.searchTerm, options?.department])

    return { events: filteredEvents, allEvents: events, loading, error, refetch, lastFetched }
}
