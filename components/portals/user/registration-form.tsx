"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, CheckCircle2, Loader2, AlertCircle, Ticket } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"
import type { Event } from "@prisma/client"

interface RegistrationFormProps {
  eventId: string
}

type RegistrationStep = "loading" | "pass-required" | "details" | "confirmation"

export function RegistrationForm({ eventId }: RegistrationFormProps) {
  const router = useRouter()
  const { user, userData } = useAuth()
  const [step, setStep] = useState<RegistrationStep>("loading")
  const [event, setEvent] = useState<Event | null>(null)
  const [passValidation, setPassValidation] = useState<{ valid: boolean; reason?: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    teamName: "",
    memberName: "",
    memberEmail: "",
    memberPhone: "",
    additionalMembers: "",
  })

  useEffect(() => {
    const fetchEventAndValidate = async () => {
      if (!user || !userData) {
        router.push("/public/auth/login")
        return
      }

      try {
        setLoading(true)
        setError(null)

        // Fetch event details
        const eventResponse = await fetch(`/api/events/${eventId}`)
        const eventData = await eventResponse.json()

        if (!eventData.success || !eventData.data) {
          setError("Event not found")
          setLoading(false)
          return
        }

        const fetchedEvent = eventData.data as Event
        setEvent(fetchedEvent)

        // Check pass validation for Technical and Cultural events
        if (fetchedEvent.category === "Technical" || fetchedEvent.category === "Cultural") {
          const token = localStorage.getItem("accessToken")
          const validationResponse = await fetch("/api/passes/validate", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: token ? `Bearer ${token}` : "",
            },
            body: JSON.stringify({
              eventId: parseInt(eventId),
              userId: userData.id,
            }),
          })

          const validationData = await validationResponse.json()

          if (!validationData.success || !validationData.valid) {
            setPassValidation({
              valid: false,
              reason: validationData.reason || "Pass validation failed",
            })
            setStep("pass-required")
            setLoading(false)
            return
          }

          setPassValidation({ valid: true })
        }

        setStep("details")
      } catch (err: any) {
        console.error("Error fetching event:", err)
        setError(err.message || "Failed to load event")
      } finally {
        setLoading(false)
      }
    }

    fetchEventAndValidate()
  }, [eventId, user, userData, router])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const canSubmit = formData.teamName && formData.memberName && formData.memberEmail && formData.memberPhone

  const handleSubmit = async () => {
    if (!canSubmit || !event) return

    setSubmitting(true)
    setError(null)

    try {
      const token = localStorage.getItem("accessToken")
      let googleId: string | null = null
      if (!token && typeof window !== "undefined") {
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser)
            googleId = parsed?.googleId || null
          } catch {
            googleId = null
          }
        }
      }

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      }
      if (token) {
        headers.Authorization = `Bearer ${token}`
      } else if (googleId) {
        headers["x-google-id"] = googleId
      }

      let url = "/api/registrations"
      if (!token && userData?.id) {
        url = `/api/registrations?userId=${userData.id}`
      } else if (!token && googleId) {
        url = `/api/registrations?googleId=${encodeURIComponent(googleId)}`
      }

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          eventId: parseInt(eventId),
          userId: userData?.id,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        if (data.requiresPass) {
          setStep("pass-required")
          setPassValidation({
            valid: false,
            reason: data.error || "Pass required",
          })
        } else {
          throw new Error(data.error || "Registration failed")
        }
        return
      }

      setStep("confirmation")
    } catch (err: any) {
      setError(err.message || "Failed to register. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || step === "loading") {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-12">
        <Card className="p-12 text-center backdrop-blur-md bg-[rgba(13,19,33,0.7)] border border-[rgba(201,162,39,0.2)]">
          <Loader2 className="w-8 h-8 animate-spin text-[#c9a227] mx-auto mb-4" />
          <p className="text-[#8b7355]">Loading event details...</p>
        </Card>
      </div>
    )
  }

  if (error && !event) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-12">
        <Card className="p-12 text-center backdrop-blur-md bg-[rgba(13,19,33,0.7)] border border-[rgba(201,162,39,0.2)]">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-[#8b7355] mb-4">{error}</p>
          <Button onClick={() => router.push("/public?page=events")} variant="outline" className="border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227]/10">
            Back to Events
          </Button>
        </Card>
      </div>
    )
  }

  if (step === "pass-required") {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-12">
        <Card className="p-8 space-y-6 backdrop-blur-md bg-[rgba(13,19,33,0.7)] border border-[rgba(201,162,39,0.2)]">
          <div className="text-center space-y-4">
            <Ticket className="w-16 h-16 text-[#c9a227] mx-auto" />
            <h2 className="text-2xl font-bold text-[#c9a227]">Pass Required</h2>
            <p className="text-[#8b7355]">
              {passValidation?.reason || "You need a pass to register for this event"}
            </p>
          </div>

          {event && (
            <Card className="p-4 bg-[rgba(13,19,33,0.5)] border border-[rgba(201,162,39,0.2)]">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#8b7355]">Event:</span>
                  <span className="font-semibold text-[#d4c5a9]">{event.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8b7355]">Category:</span>
                  <span className="font-semibold text-[#d4c5a9]">{event.category}</span>
                </div>
                {event.day && (
                  <div className="flex justify-between">
                    <span className="text-[#8b7355]">Day:</span>
                    <span className="font-semibold text-[#d4c5a9]">Day {event.day}</span>
                  </div>
                )}
              </div>
            </Card>
          )}

          <div className="flex gap-4">
            <Button onClick={() => router.back()} variant="outline" className="flex-1 border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227]/10">
              Back
            </Button>
            <Button
              onClick={() => router.push("/public/passes")}
              className="flex-1 bg-[#c9a227] hover:bg-[#d4af37] text-black"
            >
              Buy Pass
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  if (step === "confirmation") {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-12">
        <Card className="p-8 space-y-6 backdrop-blur-md bg-[rgba(13,19,33,0.7)] border border-[rgba(201,162,39,0.2)]">
          <div className="text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-[#c9a227] mx-auto" />
            <h2 className="text-2xl font-bold text-[#c9a227]">Registration Confirmed!</h2>
            <p className="text-[#8b7355]">Your registration for {event?.name} has been confirmed</p>
          </div>

          <Card className="p-6 bg-[rgba(13,19,33,0.5)] border border-[rgba(201,162,39,0.2)]">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-[#8b7355]">Event</span>
                <span className="font-semibold text-[#d4c5a9]">{event?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8b7355]">Category</span>
                <span className="font-semibold text-[#d4c5a9]">{event?.category}</span>
              </div>
              {formData.teamName && (
                <div className="flex justify-between">
                  <span className="text-[#8b7355]">Team</span>
                  <span className="font-semibold text-[#d4c5a9]">{formData.teamName}</span>
                </div>
              )}
            </div>
          </Card>

          <div className="flex gap-3 pt-4 border-t border-[rgba(201,162,39,0.1)]">
            <Link href="/public?page=events" className="flex-1">
              <Button variant="outline" className="w-full border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227]/10">
                Browse More Events
              </Button>
            </Link>
            <Link href="/portal/user?page=dashboard" className="flex-1">
              <Button className="w-full bg-[#c9a227] hover:bg-[#d4af37] text-black">
                Go to Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-12">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()} className="border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227]/10">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-[#c9a227]">Registration</h1>
          <p className="text-[#8b7355]">{event?.name}</p>
        </div>
      </div>

      {/* Details Step */}
      <Card className="p-8 space-y-6 backdrop-blur-md bg-[rgba(13,19,33,0.7)] border border-[rgba(201,162,39,0.2)]">
        <div>
          <h2 className="text-2xl font-bold text-[#c9a227] mb-1">Registration Details</h2>
          <p className="text-[#8b7355]">Provide your details to complete registration</p>
        </div>

        {event && (event.category === "Technical" || event.category === "Cultural") && passValidation?.valid && (
          <Card className="p-4 bg-blue-50 border-blue-200">
            <p className="text-sm text-blue-800">
              ✓ You have a valid {event.category} pass for this event
            </p>
          </Card>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#c9a227] mb-2">Team Name (Optional)</label>
            <Input
              className="bg-[rgba(13,19,33,0.5)] border-[rgba(201,162,39,0.2)] text-[#d4c5a9] focus:ring-[#c9a227] placeholder:text-gray-600"
              placeholder="Enter your team name"
              value={formData.teamName}
              onChange={(e) => handleInputChange("teamName", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#c9a227] mb-2">Full Name *</label>
            <Input
              className="bg-[rgba(13,19,33,0.5)] border-[rgba(201,162,39,0.2)] text-[#d4c5a9] focus:ring-[#c9a227] placeholder:text-gray-600"
              placeholder="Your full name"
              value={formData.memberName}
              onChange={(e) => handleInputChange("memberName", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#c9a227] mb-2">Email Address *</label>
            <Input
              className="bg-[rgba(13,19,33,0.5)] border-[rgba(201,162,39,0.2)] text-[#d4c5a9] focus:ring-[#c9a227] placeholder:text-gray-600"
              type="email"
              placeholder="your.email@example.com"
              value={formData.memberEmail}
              onChange={(e) => handleInputChange("memberEmail", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#c9a227] mb-2">Phone Number *</label>
            <Input
              className="bg-[rgba(13,19,33,0.5)] border-[rgba(201,162,39,0.2)] text-[#d4c5a9] focus:ring-[#c9a227] placeholder:text-gray-600"
              placeholder="+91-XXXXXXXXXX"
              value={formData.memberPhone}
              onChange={(e) => handleInputChange("memberPhone", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#c9a227] mb-2">
              Additional Team Members (Optional)
            </label>
            <Input
              className="bg-[rgba(13,19,33,0.5)] border-[rgba(201,162,39,0.2)] text-[#d4c5a9] focus:ring-[#c9a227] placeholder:text-gray-600"
              placeholder="Names separated by commas"
              value={formData.additionalMembers}
              onChange={(e) => handleInputChange("additionalMembers", e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex gap-3 pt-4 border-t border-[rgba(201,162,39,0.1)]">
          <Button onClick={() => router.back()} variant="outline" className="flex-1 border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227]/10">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="flex-1 bg-[#c9a227] hover:bg-[#d4af37] text-black"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Registering...
              </>
            ) : (
              "Confirm Registration"
            )}
          </Button>
        </div>
      </Card>
    </div>
  )
}
