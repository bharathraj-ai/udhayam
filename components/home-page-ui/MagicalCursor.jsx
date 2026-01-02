"use client"
import { useEffect, useRef } from 'react'
import styles from '../../app/public/imported-home/home.module.css'

export default function MagicalCursor() {
    const canvasRef = useRef(null)
    const particles = useRef([])
    const cursor = useRef({ x: 0, y: 0 })
    const isMoving = useRef(false)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        let animationFrameId

        const resizeCanvas = () => {
            if (!canvas || typeof window === 'undefined') return
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
        }

        if (typeof window !== 'undefined') {
            window.addEventListener('resize', resizeCanvas)
            resizeCanvas()
        }

        // Particle Class
        class Particle {
            constructor(x, y) {
                this.x = x
                this.y = y
                this.size = Math.random() * 3 + 1
                this.speedX = Math.random() * 2 - 1
                this.speedY = Math.random() * 2 - 1
                this.color = Math.random() > 0.5 ? '212, 175, 55' : '255, 255, 255' // Gold & White
                this.life = 1.0
                this.decay = Math.random() * 0.02 + 0.01
            }

            update() {
                this.x += this.speedX
                this.y += this.speedY
                if (this.size > 0.2) this.size -= 0.05
                this.life -= this.decay
            }

            draw() {
                if (!ctx) return
                ctx.fillStyle = `rgba(${this.color}, ${this.life})`
                ctx.beginPath()
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
                ctx.fill()

                // Glow effect
                ctx.shadowBlur = 10
                ctx.shadowColor = `rgba(${this.color}, 0.5)`
            }
        }

        const handleMouseMove = (e) => {
            cursor.current = { x: e.clientX, y: e.clientY }
            isMoving.current = true

            // Spawn particles on move (dense trail)
            for (let i = 0; i < 3; i++) {
                particles.current.push(new Particle(cursor.current.x, cursor.current.y))
            }
        }

        const animate = () => {
            if (!canvas || !ctx) return
            // Clear but leave a slight trail for smooth blur
            ctx.clearRect(0, 0, canvas.width, canvas.height)

            // Handle Particles
            for (let i = 0; i < particles.current.length; i++) {
                particles.current[i].update()
                particles.current[i].draw()

                if (particles.current[i].life <= 0 || particles.current[i].size <= 0.2) {
                    particles.current.splice(i, 1)
                    i--
                }
            }

            // Idle "Aura" when not moving
            if (!isMoving.current && Math.random() > 0.9) {
                particles.current.push(new Particle(cursor.current.x, cursor.current.y))
            }
            isMoving.current = false // Reset move flag

            animationFrameId = requestAnimationFrame(animate)
        }

        if (typeof window !== 'undefined') {
            window.addEventListener('mousemove', handleMouseMove)
            animate()
        }

        return () => {
            if (typeof window !== 'undefined') {
                window.removeEventListener('resize', resizeCanvas)
                window.removeEventListener('mousemove', handleMouseMove)
            }
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId)
            }
        }
    }, [])

    // Ref for the DOM cursor element
    const cursorDot = useRef(null)

    useEffect(() => {
        if (typeof window === 'undefined') return

        const moveCursor = (e) => {
            if (cursorDot.current) {
                cursorDot.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`
            }
        }
        window.addEventListener('mousemove', moveCursor)
        return () => {
            if (typeof window !== 'undefined') {
                window.removeEventListener('mousemove', moveCursor)
            }
        }
    }, [])

    return (
        <>
            <canvas
                ref={canvasRef}
                className={styles.canvasCursor}
            />
            {/* Restored Wand Tip */}
            <div
                ref={cursorDot}
                className={styles.magicCursor}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    pointerEvents: 'none',
                    zIndex: 10000
                }}
            />
        </>
    )
}
