'use client'

import Day2Route from '@/components/map-interface/Day2Route'
import Image from 'next/image'

export default function Day2Page() {
    return (
        <>
            <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
                {/* Base Image */}
                <Image
                    src="/day2-bg.png"
                    alt="Day 2 Background"
                    fill
                    priority
                    style={{ objectFit: 'cover' }}
                    quality={75}
                    sizes="100vw"
                />

                {/* Moonlight Cinematic Overlays */}
                <div className="absolute inset-0 bg-black/40 mix-blend-multiply" /> {/* Darker Night Base */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,10,20,0.7)_100%)]" /> {/* Cold Vignette */}
                <div className="absolute inset-0 bg-blue-900/20 mix-blend-overlay" /> {/* Midnight Blue Tint */}

                {/* Moving Moonlight Spotlight */}
                <div className="absolute inset-0 animate-spotlight-cool opacity-30 mix-blend-soft-light bg-[radial-gradient(circle_at_50%_50%,rgba(200,225,255,0.3)_0%,transparent_60%)]" />

                {/* Floating Stardust Particles */}
                <div className="absolute inset-0 overflow-hidden">
                    {[...Array(20)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute rounded-full bg-blue-100/70 blur-[0.5px] animate-float-stardust"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                width: `${Math.random() * 3 + 1}px`,
                                height: `${Math.random() * 3 + 1}px`,
                                animationDuration: `${Math.random() * 15 + 10}s`,
                                animationDelay: `${Math.random() * 5}s`
                            }}
                        />
                    ))}
                </div>
            </div>

            <div className="relative z-10">
                <Day2Route />
            </div>

            <style jsx global>{`
                @keyframes spotlight-cool {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50% { transform: translate(-5%, 5%) scale(1.1); }
                }
                .animate-spotlight-cool {
                    animation: spotlight-cool 25s infinite ease-in-out;
                }
                @keyframes float-stardust {
                    0% { transform: translate(0, 0) scale(0.8); opacity: 0; }
                    20% { opacity: 0.6; }
                    80% { opacity: 0.6; }
                    100% { transform: translate(10vw, -15vh) scale(1.2); opacity: 0; }
                }
                .animate-float-stardust {
                    animation-name: float-stardust;
                    animation-timing-function: linear;
                    animation-iteration-count: infinite;
                }
            `}</style>
        </>
    )
}
