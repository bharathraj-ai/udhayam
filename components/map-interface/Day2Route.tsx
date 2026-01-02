'use client'

import { useState, useEffect } from 'react'
import { useEventMap } from '@/hooks/useEventMap'
import type { EventData } from '@/hooks/useEventMap'
import Checkpoint from './Checkpoint'
import RoutePath from './RoutePath'
import EventPopup from './EventPopup'
import { Loader2 } from 'lucide-react'

import Image from 'next/image'

interface Day2RouteProps {
    onBack?: () => void
}

import { useParallax } from '@/hooks/useParallax'
import MapParallaxLayer from './MapParallaxLayer'

export default function Day2Route({ onBack }: Day2RouteProps) {
    const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null)
    const [isMobile, setIsMobile] = useState(false)
    const scrollY = useParallax()

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768)
        }
        checkMobile()
        window.addEventListener('resize', checkMobile)
        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    // Fetch all events for Day 2
    const { events, loading } = useEventMap({ day: 'Day 2' })

    const eventsToDisplay = loading ? [] : events

    // Calculate dynamic height: Base 1000px + 200px per event
    const calculatedHeight = Math.max(1000, eventsToDisplay.length * 200 + 400)

    return (
        <>
            {/* Parallax Layer */}
            <MapParallaxLayer scrollY={scrollY} baseSpeed={0.3} />

            <div className="detailed-route" style={{
                minHeight: '100vh',
                position: 'relative',
                zIndex: 2,
                background: 'transparent',
                overflowX: 'hidden',
                paddingBottom: '100px'
            }}>

                <button
                    onClick={onBack}
                    className="route-back"
                    style={{ textDecoration: 'none', zIndex: 10, position: 'fixed', top: '20px', left: '20px' }}
                >
                    ← Back to Map
                </button>
                <div className="route-header" style={{ position: 'relative', zIndex: 1, paddingTop: '40px' }}>
                    <h1 className="route-title-large">DAY 2</h1>
                </div>

                <div className="checkpoints-container" style={{
                    height: `${calculatedHeight}px`,
                    position: 'relative',
                    width: '100%',
                    maxWidth: '1000px',
                    margin: '0 auto'
                }}>
                    {loading ? (
                        <div className="flex h-full items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-white" />
                        </div>
                    ) : (
                        <>
                            <RoutePath total={eventsToDisplay.length} type="cultural" height={calculatedHeight} isMobile={isMobile} />
                            {eventsToDisplay.map((event, index) => (
                                <Checkpoint
                                    key={event.id}
                                    event={event}
                                    position={index}
                                    total={eventsToDisplay.length}
                                    height={calculatedHeight}
                                    type="cultural"
                                    onClick={() => setSelectedEvent(event)}
                                    isMobile={isMobile}
                                />
                            ))}
                        </>
                    )}
                </div>

                {/* Decorative elements */}
                <div className="map-decorations">
                </div>
            </div>

            {selectedEvent && (
                <EventPopup event={selectedEvent} onClose={() => setSelectedEvent(null)} dayType="day2" />
            )}
        </>
    )
}
