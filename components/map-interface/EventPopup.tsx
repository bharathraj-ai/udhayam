import type { EventData } from '@/hooks/useEventMap'
import Image from 'next/image'

interface EventPopupProps {
    event: EventData
    onClose: () => void
    dayType: 'day1' | 'day2'
}

export default function EventPopup({ event, onClose, dayType }: EventPopupProps) {
    const backgroundImage = dayType === 'day1' ? '/day1-bg.png' : '/day2-bg.png'

    return (
        <div
            className="event-popup-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose()
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onClose()
                if (e.key === 'Escape') onClose()
            }}
        >
            <div
                className={`event-popup event-popup-${dayType}`}
                style={{
                    position: 'relative',
                    overflow: 'hidden'
                }}
            >
                <Image
                    src={backgroundImage}
                    alt="Popup Background"
                    fill
                    style={{ objectFit: 'cover', zIndex: -1 }}
                    sizes="(max-width: 768px) 100vw, 500px"
                />

                <button className="event-popup-close" onClick={onClose}>×</button>
                <h2 className="event-popup-title">{event.name}</h2>
                {event.time && (
                    <div className="event-popup-info">
                        <div className="event-popup-label">⏰ Timing:</div>
                        <div className="event-popup-value">{event.time}</div>
                    </div>
                )}
                {event.coordinator && (
                    <div className="event-popup-info">
                        <div className="event-popup-label">👤 Coordinator:</div>
                        <div className="event-popup-value">{event.coordinator}</div>
                    </div>
                )}
                {event.contact && (
                    <div className="event-popup-info">
                        <div className="event-popup-label">📞 Contact Us:</div>
                        <a href={`tel:${event.contact}`} className="event-popup-contact">
                            {event.contact}
                        </a>
                    </div>
                )}
            </div>
        </div>
    )
}
