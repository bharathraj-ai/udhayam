'use client'

import { useState } from 'react'
import { useEventMap } from '@/hooks/useEventMap'
import type { EventData } from '@/hooks/useEventMap' // Import type from hook
import Checkpoint from './Checkpoint'
import RoutePath from './RoutePath'
import EventPopup from './EventPopup'
import { Loader2 } from 'lucide-react'

import Image from 'next/image'

interface Day1RouteProps {
    onBack?: () => void
}

export default function Day1Route({ onBack }: Day1RouteProps) {
    const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null)

    // Fetch all events for Day 1
    const { events, loading } = useEventMap({ day: 'Day 1' })

    const eventsToDisplay = loading ? [] : events

    return (
        <>
            <div className="detailed-route" style={{ height: '100vh', overflow: 'hidden', minHeight: 'unset', position: 'relative' }}>
                <Image
                    src="/day1-bg.png"
                    alt="Day 1 Background"
                    fill
                    priority
                    style={{ objectFit: 'cover', transform: 'scaleX(-1)', zIndex: 0 }}
                    quality={75}
                    sizes="100vw"
                />
                <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 0 }} />
                <button
                    onClick={onBack}
                    className="route-back"
                    style={{ textDecoration: 'none', zIndex: 10 }}
                >
                    ← Back to Map
                </button>
                <div className="route-header">
                    <h1 className="route-title-large">DAY 1</h1>
                </div>

                <div className="checkpoints-container" style={{ height: 'calc(100% - 100px)', position: 'relative', minHeight: 'unset' }}>
                    {loading ? (
                        <div className="flex h-full items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-white" />
                        </div>
                    ) : (
                        <>
                            <RoutePath total={eventsToDisplay.length} type="technical" />
                            {eventsToDisplay.map((event, index) => (
                                <Checkpoint
                                    key={event.id}
                                    event={event}
                                    position={index}
                                    total={eventsToDisplay.length}
                                    type="technical"
                                    onClick={() => setSelectedEvent(event)}
                                />
                            ))}
                            {eventsToDisplay.length === 0 && (
                                <div className="absolute inset-0 flex items-center justify-center text-white/70">
                                    <p>No events scheduled yet.</p>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Decorative elements */}
                <div className="map-decorations">
                </div>
            </div>

            {selectedEvent && (
                <EventPopup event={selectedEvent} onClose={() => setSelectedEvent(null)} dayType="day1" />
            )}
        </>
    )
}
