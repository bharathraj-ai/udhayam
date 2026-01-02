
import { useMemo } from 'react'
import { useEventData } from '@/contexts/EventDataContext'

export interface EventData {
    id: number
    name: string
    time?: string
    coordinator?: string
    contact?: string
    category: string
    description?: string
    image?: string
    location?: string
    day?: string | number
    date?: string
}

interface UseEventMapProps {
    category?: 'Technical' | 'Cultural' | 'Sports' | 'Academic' | 'Workshop'
    day?: 'Day 1' | 'Day 2'
}

// Helper to parse time string like "10:00 AM" or "10:00 AM - 11:00 AM" into minutes from midnight
function parseTime(timeStr?: string): number {
    if (!timeStr) return 9999 // Late sorting for undefined times

    try {
        // Extract start time if range
        const startTime = timeStr.split('-')[0].trim()
        const match = startTime.match(/(\d+):(\d+)\s*(AM|PM)/i)

        if (!match) return 9999

        let hours = parseInt(match[1])
        const minutes = parseInt(match[2])
        const period = match[3].toUpperCase()

        if (period === 'PM' && hours !== 12) hours += 12
        if (period === 'AM' && hours === 12) hours = 0

        return hours * 60 + minutes
    } catch (e) {
        return 9999
    }
}

export function useEventMap({ category, day }: UseEventMapProps = {}) {
    // Use shared event data from context
    const { events: rawEvents, loading, error } = useEventData()

    // Transform and filter events based on props
    const events = useMemo(() => {
        // Map 'Day 1' -> 1, 'Day 2' -> 2 for filtering
        const dayNum = day === 'Day 1' ? 1 : (day === 'Day 2' ? 2 : undefined)

        // Filter by category and day
        let filtered = rawEvents.filter((event: any) => {
            // Only include scheduled events
            if (event.status !== 'Scheduled') return false

            // Filter by category if specified
            if (category && event.category !== category) return false

            // Filter by day if specified
            if (dayNum && event.day !== dayNum) return false

            return true
        })

        // Transform to EventData interface
        const transformedEvents: EventData[] = filtered.map((event: any) => ({
            id: event.id,
            name: event.name,
            time: event.time,
            coordinator: event.coordinatorName || 'To be announced',
            contact: event.coordinatorPhone || 'N/A',
            category: event.category,
            description: event.description,
            image: event.image,
            location: event.location,
            day: event.day,
            date: event.date
        }))

        // Sort events chronologically by time
        transformedEvents.sort((a, b) => parseTime(a.time) - parseTime(b.time))

        return transformedEvents
    }, [rawEvents, category, day])

    return { events, loading, error }
}
