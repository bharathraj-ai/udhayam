import { memo } from 'react'
import { getRouteCoordinates, getEventCoordinates } from '@/lib/utils/mapUtils'

interface RoutePathProps {
    total: number
    type: 'technical' | 'cultural'
    height?: number
    isMobile?: boolean
}

function RoutePath({ total, type, height = 1000, isMobile = false }: RoutePathProps) {
    if (!total || total < 1) return null

    const points = Array.from({ length: total }, (_, i) => getRouteCoordinates(i, total, height))

    // Main vertical line path (Center)
    // Start from top to bottom
    const lineX = isMobile ? 50 : 500
    const mainLinePath = `M ${lineX} 0 L ${lineX} ${height}`

    return (
        <svg
            className="route-path-svg"
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 1
            }}
            preserveAspectRatio="none"
            viewBox={`0 0 1000 ${height}`}
        >
            {/* Main Central Line - Outer Glow/Stroke */}
            <path
                d={mainLinePath}
                fill="none"
                stroke={type === 'technical' ? '#f0e6d2' : '#E6E6FA'}
                strokeWidth="8"
                strokeLinecap="round"
                opacity="0.3"
            />
            {/* Main Central Line - Inner Solid */}
            <path
                d={mainLinePath}
                fill="none"
                stroke={type === 'technical' ? '#FFA500' : '#FFD700'}
                strokeWidth="4"
                strokeLinecap="round"
            />

            {/* Event Connectors */}
            {points.map((point, i) => {
                const { x: endX, y: endY } = getEventCoordinates(i, total, height)
                // point is the center point on the line? No, getRouteCoordinates returns center point.
                // But getEventCoordinates handles the offset.

                // Draw horizontal line from center (point.x, point.y) to event (endX, endY)
                // Actually getRouteCoordinates returns {x=500, y}. 
                // So connector is from (500, endY) to (endX, endY)

                return (
                    <g key={`connector-${i}`}>
                        <line
                            x1="500"
                            y1={endY}
                            x2={endX}
                            y2={endY}
                            stroke={type === 'technical' ? '#FFA500' : '#FFD700'}
                            strokeWidth="2"
                        />
                        {/* Dot on the central line */}
                        <circle
                            cx="500"
                            cy={endY}
                            r="6"
                            fill={type === 'technical' ? '#000' : '#4B0082'}
                            stroke={type === 'technical' ? '#FFA500' : '#FFD700'}
                            strokeWidth="2"
                        />
                    </g>
                )
            })}

            {/* START Marker */}
            <g transform={`translate(${lineX}, 40)`}>
                <circle r="30" fill={type === 'technical' ? '#FFA500' : '#FFD700'} stroke="#fff" strokeWidth="2" />
                <text
                    y="5"
                    textAnchor="middle"
                    fill="#000"
                    fontSize="14"
                    fontWeight="bold"
                    fontFamily="serif"
                >START</text>
            </g>

            {/* END Marker */}
            <g transform={`translate(${lineX}, ${height - 40})`}>
                <circle r="30" fill={type === 'technical' ? '#FFA500' : '#FFD700'} stroke="#fff" strokeWidth="2" />
                <text
                    y="5"
                    textAnchor="middle"
                    fill="#000"
                    fontSize="14"
                    fontWeight="bold"
                    fontFamily="serif"
                >END</text>
            </g>
        </svg>
    )
}

export default memo(RoutePath)
