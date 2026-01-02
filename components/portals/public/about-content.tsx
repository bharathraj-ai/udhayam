"use client"

import { useState } from 'react'
import HomeMap from '@/components/map-interface/HomeMap'
import Day1Route from '@/components/map-interface/Day1Route'
import Day2Route from '@/components/map-interface/Day2Route'
import { PublicPage } from '@/app/public/page'
import Image from 'next/image'

interface AboutContentProps {
  onNavigate?: (page: PublicPage) => void
}

type MapView = 'home' | 'day1' | 'day2'

export function AboutContent({ onNavigate }: AboutContentProps) {
  const [currentView, setCurrentView] = useState<MapView>('home')

  const handleDayClick = (day: 'day1' | 'day2') => {
    setCurrentView(day)
  }

  const handleBackToMap = () => {
    setCurrentView('home')
  }

  return (
    <main className="parchment-map">


      {currentView === 'day1' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
          <Image
            src="/day1-bg.png"
            alt="Day 1 Background"
            fill
            priority
            style={{ objectFit: 'cover' }}
            quality={75}
            sizes="100vw"
          />
        </div>
      )}

      {currentView === 'day2' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
          <Image
            src="/day2-bg.png"
            alt="Day 2 Background"
            fill
            priority
            style={{ objectFit: 'cover' }}
            quality={75}
            sizes="100vw"
          />
        </div>
      )}

      {currentView === 'home' && <HomeMap onDayClick={handleDayClick} />}
      {currentView === 'day1' && <Day1Route onBack={handleBackToMap} />}
      {currentView === 'day2' && <Day2Route onBack={handleBackToMap} />}
    </main>
  )
}

