"use client"

import { AuthProvider } from "@/contexts/AuthContext"
import { EventDataProvider } from "@/contexts/EventDataContext"
import { LoadingProvider } from "@/contexts/LoadingContext"
import { ThemeProvider } from "@/components/theme-provider"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <EventDataProvider>
          <LoadingProvider>{children}</LoadingProvider>
        </EventDataProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}


