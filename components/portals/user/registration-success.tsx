"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CheckCircle2, Download, Share2, Home, Ticket } from "lucide-react"

interface RegistrationSuccessProps {
  eventId: string
}

export function RegistrationSuccess({ eventId }: RegistrationSuccessProps) {
  const [registration, setRegistration] = useState<any>(null)

  useEffect(() => {
    const reg = localStorage.getItem(`registration_${eventId}`)
    if (reg) {
      setRegistration(JSON.parse(reg))
    }
  }, [eventId])

  if (!registration) {
    return null
  }

  const ticketId = `UDHAYAM-${eventId}-${Date.now()}`

  return (
    <div className="py-12 px-4 md:px-8 lg:px-12">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Success Message */}
        <div className="text-center space-y-4">
          <CheckCircle2 className="w-20 h-20 text-[#c9a227] mx-auto" />
          <h1 className="text-4xl font-bold text-[#c9a227] drop-shadow-md">Registration Confirmed!</h1>
          <p className="text-lg text-[#8b7355]">You're all set for <span className="text-[#d4c5a9] font-medium">{registration.eventName}</span></p>
        </div>

        {/* Digital Pass */}
        <Card className="p-8 bg-gradient-to-br from-[#1a1f2e] to-[#0d1321] border border-[#c9a227] text-white rounded-2xl shadow-[0_0_25px_rgba(201,162,39,0.15)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#c9a227] opacity-5 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#c9a227] opacity-5 rounded-full blur-3xl -ml-10 -mb-10"></div>
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Your Digital Pass</h2>
            <div className="space-y-4 relative z-10">
              <div>
                <p className="text-[#8b7355] text-sm uppercase tracking-wider">Event</p>
                <p className="text-2xl font-bold text-[#c9a227]">{registration.eventName}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[#8b7355] text-sm uppercase tracking-wider">Team</p>
                  <p className="font-semibold text-[#d4c5a9]">{registration.teamName}</p>
                </div>
                <div>
                  <p className="text-[#8b7355] text-sm uppercase tracking-wider">Member</p>
                  <p className="font-semibold text-[#d4c5a9]">{registration.memberName}</p>
                </div>
              </div>
              <div>
                <p className="text-[#8b7355] text-sm mb-2 uppercase tracking-wider">Ticket ID</p>
                <p className="font-mono text-lg font-bold bg-black/30 text-[#c9a227] p-3 rounded-lg border border-[#c9a227]/30">{ticketId}</p>
              </div>
              <div className="pt-4 border-t border-[#c9a227]/20">
                <div className="w-32 h-32 bg-white/95 p-2 rounded-lg flex items-center justify-center shadow-inner">
                  <CheckCircle2 className="w-16 h-16 text-[#0d1321]" />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Registration Details */}
        <Card className="p-6 space-y-4 backdrop-blur-md bg-[rgba(13,19,33,0.7)] border border-[rgba(201,162,39,0.2)]">
          <h3 className="font-bold text-[#c9a227] text-lg">Registration Details</h3>
          <div className="space-y-2">
            <div className="flex justify-between py-2 border-b border-[rgba(201,162,39,0.1)]">
              <span className="text-[#8b7355]">Email</span>
              <span className="font-medium text-[#d4c5a9]">{registration.memberEmail}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[rgba(201,162,39,0.1)]">
              <span className="text-[#8b7355]">Phone</span>
              <span className="font-medium text-[#d4c5a9]">{registration.memberPhone}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#8b7355]">Registered At</span>
              <span className="font-medium text-[#d4c5a9]">
                {new Date(registration.registeredAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button className="flex-1 bg-[#c9a227] hover:bg-[#d4af37] text-black gap-2 font-semibold">
            <Download className="w-4 h-4" />
            Download Pass
          </Button>
          <Button variant="outline" className="flex-1 gap-2 bg-transparent border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227]/10 hover:text-[#d4af37]">
            <Share2 className="w-4 h-4" />
            Share
          </Button>
        </div>

        {/* Footer Links */}
        <div className="text-center space-y-3">
          <p className="text-sm text-[#8b7355]">Check your email for event details and updates</p>
          <Link href="/portal/user">
            <Button variant="outline" className="gap-2 bg-transparent border-none text-[#c9a227] hover:text-[#d4af37] hover:bg-transparent p-0">
              <Home className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
