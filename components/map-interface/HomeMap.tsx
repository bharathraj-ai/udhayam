'use client'

import { memo, useState, useEffect } from 'react'
import Image from 'next/image'

interface HomeMapProps {
    onDayClick: (day: 'day1' | 'day2') => void
}

function HomeMap({ onDayClick }: HomeMapProps) {
    const [isOpening, setIsOpening] = useState(false)
    const [selectedDay, setSelectedDay] = useState<'day1' | 'day2' | null>(null)
    // Stages: 
    // Acts:
    // 0: Idle
    // 1: Act I - Spell Ignition (0s - 0.4s)
    // 2: Act II - Book Opening (0.4s - 1.4s)
    // 3: Act III - Right Page Settle (1.0s - 1.8s)
    // 4: Act IV - Depth & Light (1.8s - 2.4s)
    // 5: Final State (2.4s+)
    const [stage, setStage] = useState(0)

    useEffect(() => {
        if (!isOpening) return

        const timeouts = [
            setTimeout(() => setStage(1), 10),    // Act I: Ignition (Darken, Seam, Dust)
            setTimeout(() => setStage(2), 400),   // Act II: Opening (Rotation +/- 14deg)
            setTimeout(() => setStage(3), 1000),  // Act III: Settle (Slide left, overlaps II)
            setTimeout(() => setStage(4), 1800),  // Act IV: Depth & Light (Pulse, Seam dissolve)
            setTimeout(() => setStage(5), 2400),  // Final: Interactive
        ]

        return () => timeouts.forEach(clearTimeout)
    }, [isOpening])

    const handleDayClick = (day: 'day1' | 'day2') => {
        if (isOpening) return
        setIsOpening(true)
        setSelectedDay(day)

        // Wait for animation to fully play out before navigating
        setTimeout(() => {
            onDayClick(day)
        }, 2500)
    }

    return (
        <div className={`home-map w-full h-screen overflow-hidden bg-[#1a0f0a] relative perspective-container transition-all duration-1000 ${stage >= 1 ? 'brightness-[0.96]' : ''}`}>
            {/* Ambient System - Dust Particles */}
            {stage >= 1 && (
                <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
                    {[...Array(20)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute bg-amber-200/60 rounded-full animate-float-particle"
                            style={{
                                left: `${50 + (Math.random() * 20 - 10)}%`,
                                top: `${50 + (Math.random() * 40 - 20)}%`,
                                width: Math.random() * 3 + 1 + 'px',
                                height: Math.random() * 3 + 1 + 'px',
                                animationDelay: Math.random() * 1 + 's',
                                animationDuration: Math.random() * 2 + 2 + 's'
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Main Book Container */}
            <div className={`relative w-full h-full flex transform-style-3d transition-transform duration-1000 ease-in-out
                ${stage >= 1 ? '-translate-y-1' : ''} /* Act I: Lift 4-5px */
            `}>

                {/* Book Spine Shadow/Glow (Behind pages) */}
                <div className={`absolute left-1/2 top-0 bottom-0 w-32 -ml-16 z-0 transition-all duration-1000
                    ${stage === 0 ? 'opacity-0' : ''}
                    ${stage === 1 ? 'opacity-100 scale-y-110' : ''} /* Act I: Ignition */
                    ${stage >= 2 ? 'opacity-40 w-16 -ml-8' : ''} /* Act II: Fades back */
                    ${stage >= 4 ? 'opacity-0' : ''} /* Act IV: Dissolves */
                `}>
                    <div className="w-full h-full bg-orange-500 blur-3xl opacity-30" />
                </div>

                {/* Day 1 Page (Left) */}
                <div
                    className={`relative w-1/2 h-full cursor-pointer origin-right transition-all ease-in-out
                        ${stage >= 1 ? 'brightness-110' : 'hover:brightness-105'}
                        ${stage >= 4 ? 'animate-pulse-warm' : ''} /* Act IV: Amber warmth */
                        ${stage >= 4 ? 'shadow-[inset_-20px_0_40px_rgba(0,0,0,0.4)]' : ''} /* Act IV: Inner shadow */
                    `}
                    style={{
                        transformStyle: 'preserve-3d',
                        zIndex: selectedDay === 'day1' ? 20 : 10,
                        transform: stage >= 2 ? 'rotateY(-14deg)' : 'rotateY(0deg)', /* Act II: -14deg */
                        transitionDuration: '1000ms' /* Act II duration */
                    }}
                    onClick={() => handleDayClick('day1')}
                >
                    {/* Shadow Overlay for Spine Depth (Inner Edge) */}
                    <div className={`absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-black/80 via-black/20 to-transparent z-20 pointer-events-none transition-opacity duration-1000
                        ${stage >= 4 ? 'opacity-100' : 'opacity-0'} /* Stage 4: Depth Shadows */
                    `} />

                    <Image
                        src="/d6085801-1057-40eb-adeb-cc9c100b8bb9.png"
                        alt="Day 1"
                        fill
                        style={{ objectFit: 'cover', objectPosition: '70% 10%' }}
                        priority
                    />

                    {/* Day Label */}
                    <div className={`absolute bottom-4 left-4 z-30 transition-opacity duration-500 ${isOpening && selectedDay !== 'day1' ? 'opacity-50' : 'opacity-100'}`}>
                        <span className="text-4xl font-bold text-[#f5e6d3]" style={{
                            fontFamily: 'serif',
                            textShadow: '2px 2px 4px rgba(0,0,0,0.8), -1px -1px 2px rgba(0,0,0,0.5)'
                        }}>DAY 1</span>
                    </div>
                </div>

                {/* Day 2 Page (Right) */}
                <div
                    className={`relative w-full h-full cursor-pointer origin-left transition-all ease-in-out
                        ${stage >= 1 ? 'brightness-110' : 'hover:brightness-105'}
                        ${stage >= 4 ? 'animate-pulse-cool' : ''} /* Act IV: Moonlight pulse */
                        ${stage >= 4 ? 'shadow-[inset_20px_0_40px_rgba(0,0,0,0.4)]' : ''} /* Act IV: Inner shadow */
                    `}
                    style={{
                        width: '50%',
                        transformStyle: 'preserve-3d',
                        zIndex: selectedDay === 'day2' ? 20 : 10,
                        // Act II: Rotate 14deg. Act III: Slide 3%
                        transform: stage >= 2
                            ? `rotateY(14deg) translateX(${stage >= 3 ? '-20%' : '0'})`
                            : 'rotateY(0deg) translateX(0)',
                        transitionDuration: '1000ms', /* Matches Act II/III pacing */
                    }}
                    onClick={() => handleDayClick('day2')}
                >
                    {/* Shadow Overlay for Spine Depth (Inner Edge) */}
                    <div className={`absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-black/80 via-black/20 to-transparent z-20 pointer-events-none transition-opacity duration-1000
                        ${stage >= 4 ? 'opacity-100' : 'opacity-0'} /* Stage 4: Depth Shadows */
                    `} />

                    <Image
                        src="/2.png"
                        alt="Day 2"
                        fill
                        style={{ objectFit: 'cover', objectPosition: '20% 5%' }}
                        priority
                    />

                    {/* Day Label */}
                    <div className={`absolute bottom-4 left-4 z-30 transition-opacity duration-500 ${isOpening && selectedDay !== 'day2' ? 'opacity-50' : 'opacity-100'}`}>
                        <span className="text-4xl font-bold text-[#a8d4e6]" style={{
                            fontFamily: 'serif',
                            textShadow: '2px 2px 4px rgba(0,0,0,0.8), -1px -1px 2px rgba(0,0,0,0.5)'
                        }}>DAY 2</span>
                    </div>
                </div>

                {/* Magical Central Seam - The "Binding" */}
                {/* Act I: Awakening Glow (Golden Line) */}
                <div className={`absolute left-1/2 top-[10%] bottom-[10%] w-0.5 -ml-[1px] z-50 transition-all duration-300
                    ${stage === 1 ? 'opacity-100 bg-amber-200 shadow-[0_0_15px_2px_rgba(251,191,36,0.8)]' : 'opacity-0'}
                `} />

                {/* Natural seam - Dissolves in Act IV */}
                <div className={`absolute left-1/2 top-0 bottom-0 w-px -ml-[0.5px] z-40 transition-opacity duration-1000
                    ${stage >= 2 && stage < 4 ? 'opacity-20 bg-black' : 'opacity-0'}
                `} />

            </div>

            <style jsx>{`
                .perspective-container {
                    perspective: 2500px;
                }
                .transform-style-3d {
                    transform-style: preserve-3d;
                }
                @keyframes float-particle {
                    0% { transform: translateY(0) scale(0); opacity: 0; }
                    50% { opacity: 1; }
                    100% { transform: translateY(-100px) scale(1); opacity: 0; }
                }
                .animate-float-particle {
                    animation-name: float-particle;
                    animation-timing-function: ease-out;
                    animation-fill-mode: forwards;
                }
                @keyframes pulse-warm {
                    0%, 100% { filter: brightness(1.0) sepia(0); }
                    50% { filter: brightness(1.1) sepia(0.15); } /* Gentle warmth */
                }
                .animate-pulse-warm {
                    animation: pulse-warm 4s infinite ease-in-out;
                }
                @keyframes pulse-cool {
                    0%, 100% { filter: brightness(1.0) hue-rotate(0deg); }
                    50% { filter: brightness(1.1) hue-rotate(-10deg); } /* Gentle moonlight */
                }
                .animate-pulse-cool {
                    animation: pulse-cool 4s infinite ease-in-out;
                }
            `}</style>
        </div>
    )
}

export default memo(HomeMap)
