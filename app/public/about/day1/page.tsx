'use client'

import Day1Route from '@/components/map-interface/Day1Route'
import Image from 'next/image'

export default function Day1Page() {
    return (
        <>
            <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
                {/* Base Image */}
                <Image
                    src="/day1-bg.png"
                    alt="Day 1 Background"
                    fill
                    priority
                    style={{ objectFit: 'cover' }}
                    quality={75}
                    sizes="100vw"
                />

                {/* Cinematic Overlays */}
                <div className="absolute inset-0 bg-black/30 mix-blend-multiply" /> {/* Darken base */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]" /> {/* Vignette */}
                <div className="absolute inset-0 bg-amber-900/20 mix-blend-overlay" /> {/* Warmth */}

                {/* Moving Spotlight Effect */}
                <div className="absolute inset-0 animate-spotlight opacity-40 mix-blend-soft-light bg-[radial-gradient(circle_at_50%_50%,rgba(255,200,100,0.4)_0%,transparent_60%)]" />

                {/* Fireflies / Dust Particles */}
                <div className="absolute inset-0 overflow-hidden">
                    {[...Array(15)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute rounded-full bg-amber-200/80 blur-[1px] animate-float-firefly"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                width: `${Math.random() * 4 + 2}px`,
                                height: `${Math.random() * 4 + 2}px`,
                                animationDuration: `${Math.random() * 10 + 10}s`,
                                animationDelay: `${Math.random() * 5}s`
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Content Layer */}
            <div className="relative z-10">
                <Day1Route />
            </div>

            <style jsx global>{`
                @keyframes spotlight {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50% { transform: translate(5%, 5%) scale(1.1); }
                }
                .animate-spotlight {
                    animation: spotlight 20s infinite ease-in-out;
                }
                @keyframes float-firefly {
                    0% { transform: translate(0, 0); opacity: 0; }
                    20% { opacity: 0.8; }
                    80% { opacity: 0.8; }
                    100% { transform: translate(-20vw, -20vh); opacity: 0; }
                }
                .animate-float-firefly {
                    animation-name: float-firefly;
                    animation-timing-function: linear;
                    animation-iteration-count: infinite;
                }
            `}</style>
        </>
    )
}

