import { memo } from 'react'
import type { EventData } from '@/hooks/useEventMap'
import { getEventCoordinates } from '@/lib/utils/mapUtils'

interface CheckpointProps {
    event: EventData
    position: number
    total: number
    type: 'technical' | 'cultural'
    onClick: () => void
    height?: number
    isMobile?: boolean
}

function Checkpoint({
    event,
    position,
    total,
    type,
    onClick,
    height = 1000,
    isMobile = false
}: CheckpointProps) {
    const { x, y, isLeft } = getEventCoordinates(position, total, height, isMobile)

    // Convert coordinate to percentage relative to container size (width: 1000, height: dynamic)
    const left = `${(x / 1000) * 100}%`
    const top = `${(y / height) * 100}%`

    const icons = type === 'technical'
        ? ['💻', '⚙️', '🔧', '🌐', '🤖', '📊', '💡', '🔌', '⚡', '🎯']
        : ['📷', '🎤', '🎭', '🎵', '🎨', '🎪', '🎬', '🎪', '👗', '🎉']

    // Card width adjustment for mobile
    const cardWidth = isMobile ? '70vw' : '300px'
    const markerSize = isMobile ? '60px' : '80px'
    const iconSize = isMobile ? '24px' : '30px'
    const sideOffset = isMobile ? '70px' : '100px'

    return (
        <div
            role="button"
            tabIndex={0}
            className={`checkpoint checkpoint-${type}`}
            style={{
                left,
                top,
                animationDelay: `${position * 0.1}s`,
                position: 'absolute',
                transform: 'translate(-50%, -50%)', // Center on coordinate
                zIndex: 5
            }}
            onClick={onClick}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick() }}
        >
            <div className="checkpoint-marker" style={{
                width: markerSize,
                height: markerSize,
                borderRadius: '50%',
                background: type === 'technical' ? 'linear-gradient(135deg, #1a1a1a, #333)' : 'linear-gradient(135deg, #2a0a2e, #4b0082)',
                border: `3px solid ${type === 'technical' ? '#FFA500' : '#FFD700'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
                cursor: 'pointer',
                transition: 'transform 0.2s'
            }}>
                <div className="checkpoint-icon" style={{ fontSize: iconSize }}>{icons[position % icons.length] || '📍'}</div>
            </div>

            <div
                className="checkpoint-label rgb-attraction-card"
                style={{
                    position: 'absolute',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    left: isLeft ? 'auto' : sideOffset,
                    right: isLeft ? sideOffset : 'auto',
                    textAlign: isLeft ? 'right' : 'left',
                    width: cardWidth,
                    minWidth: isMobile ? '180px' : 'auto',
                    maxWidth: isMobile ? '250px' : 'auto',
                    // Card Styling
                    backgroundColor: '#FFF9F0', // Warm cream color
                    borderRadius: '8px',
                    padding: isMobile ? '8px 12px' : '12px 16px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                    border: `1px solid ${type === 'technical' ? '#FFA500' : '#FFD700'}`,
                    borderLeft: `5px solid ${type === 'technical' ? '#FFA500' : '#FFD700'}`, // Accent border
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                }}
            >
                <div className="checkpoint-name" style={{
                    fontSize: isMobile ? '14px' : '16px',
                    fontWeight: 'bold',
                    color: '#1a1a1a',
                    lineHeight: '1.2',
                    textAlign: 'left' // Ensure text aligns left inside card for readability usually
                }}>
                    {event.name}
                </div>
                {event.time && (
                    <div className="checkpoint-time" style={{
                        marginTop: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: isMobile ? '12px' : '13px',
                        color: type === 'technical' ? '#B45309' : '#4C1D95', // Dark Amber / Dark Purple
                        fontWeight: '600',
                        backgroundColor: type === 'technical' ? 'rgba(251, 191, 36, 0.2)' : 'rgba(139, 92, 246, 0.1)',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        width: 'fit-content'
                    }}>
                        <span>🕒</span>
                        <span>{event.time}</span>
                    </div>
                )}
                {event.category && (
                    <div className="checkpoint-category" style={{
                        fontSize: '11px',
                        color: '#888',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                    }}>
                        {event.category}
                    </div>
                )}
            </div>
        </div>
    )
}

export default memo(Checkpoint)
