'use client'

import { memo, useState, useEffect } from 'react'

interface MapParallaxLayerProps {
    scrollY: number
    baseSpeed?: number
}

function MapParallaxLayer({ scrollY, baseSpeed = 0.5 }: MapParallaxLayerProps) {
    const [windowHeight, setWindowHeight] = useState(1000)

    useEffect(() => {
        setWindowHeight(window.innerHeight)
        const handleResize = () => setWindowHeight(window.innerHeight)
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    // Generate deterministic particles
    const particles = Array.from({ length: 30 }, (_, i) => {
        // Pseudo-random based on index
        const randomX = (i * 17 * 13) % 100
        const randomY = (i * 23 * 7) % 100
        const size = 3 + (i % 5)
        const speed = baseSpeed + ((i % 5) * 0.1)
        const opacity = 0.3 + ((i % 5) * 0.1)

        return { id: i, x: randomX, y: randomY, size, speed, opacity }
    })

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 1,
                overflow: 'hidden'
            }}
        >
            {particles.map((particle) => {
                // Calculate wrapped Y position
                // currentY = (initialY% * height) - (scroll * speed)
                // We wrap it using modulo height
                const initialYPx = (particle.y / 100) * windowHeight
                const movement = scrollY * particle.speed
                let currentY = (initialYPx - movement) % windowHeight

                // If negative (moved off top), wrap to bottom
                if (currentY < -20) currentY += windowHeight

                return (
                    <div
                        key={particle.id}
                        style={{
                            position: 'absolute',
                            left: `${particle.x}%`,
                            top: 0,
                            width: `${particle.size * 4}px`,
                            height: `${particle.size * 4}px`,
                            backgroundColor: '#FFD700', // Gold dust
                            borderRadius: '50%',
                            opacity: particle.opacity,
                            filter: 'blur(4px)',
                            transform: `translateY(${currentY}px)`,
                            willChange: 'transform' // Optimize performance
                        }}
                    />
                )
            })}
        </div>
    )
}

export default memo(MapParallaxLayer)
