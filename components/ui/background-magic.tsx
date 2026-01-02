"use client"

import React from "react"

interface BackgroundMagicProps {
    className?: string
}

export function BackgroundMagic({ className }: BackgroundMagicProps) {
    return (
        <div className={`fixed inset-0 z-[-1] overflow-hidden pointer-events-none ${className || ""}`}>
            {/* 1. Base Background Image (Matches .magical-bg) */}
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage: "url('/hp_cinematic_bg.png')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                    backgroundAttachment: "fixed"
                }}
            />

            {/* 2. Dark Overlay (Matches .magical-bg::before) */}
            <div className="absolute inset-0 bg-[rgba(5,5,8,0.5)] z-0" />

            {/* 3. Dust Particles Animation (Matches .magical-bg::after) */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: `
                        radial-gradient(circle at 20% 30%, rgba(201, 162, 39, 0.03) 0%, transparent 2%),
                        radial-gradient(circle at 80% 70%, rgba(201, 162, 39, 0.02) 0%, transparent 1%),
                        radial-gradient(circle at 40% 80%, rgba(201, 162, 39, 0.03) 0%, transparent 2%),
                        radial-gradient(circle at 70% 20%, rgba(201, 162, 39, 0.02) 0%, transparent 1%)
                    `,
                    animation: "dustFloat 20s ease-in-out infinite"
                }}
            />
        </div>
    )
}
