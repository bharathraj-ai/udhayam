"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"

const MagicalCursor = dynamic(() => import("@/components/home-page-ui/MagicalCursor"), {
  ssr: false,
})
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Users, MapPin, Clock, Heart, Ticket, AlertCircle, CheckCircle, Loader2, UserPlus, Share2 } from "lucide-react"
import { CopyIcon } from "@/lib/svg-icons"
import { useAuth } from "@/contexts/AuthContext"
import type { Event } from "@prisma/client"

interface EventDetailsProps {
  eventId: string
}

interface TeamRoomData {
  id: string
  roomCode: string
  inviteLink: string
  memberCount: number
  status: string
  event: {
    id: number
    name: string
    minTeamMembers: number
    maxTeamMembers: number
  }
}

export function EventDetails({ eventId }: EventDetailsProps) {
  const { user, userData } = useAuth()
  const router = useRouter()
  const [isFavorite, setIsFavorite] = useState(false)
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [passValidation, setPassValidation] = useState<{ valid: boolean; reason?: string } | null>(null)
  const [checkingPass, setCheckingPass] = useState(false)

  // Solo registration state
  const [isRegistering, setIsRegistering] = useState(false)
  const [registrationStatus, setRegistrationStatus] = useState<{
    success: boolean
    message: string
  } | null>(null)
  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false)

  // Team registration state (Requirements: 3.1, 3.2, 3.3, 3.5)
  const [isCreatingTeam, setIsCreatingTeam] = useState(false)
  const [teamRoom, setTeamRoom] = useState<TeamRoomData | null>(null)
  const [existingTeamRoom, setExistingTeamRoom] = useState<TeamRoomData | null>(null)
  const [copiedInviteLink, setCopiedInviteLink] = useState(false)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(`/api/events/${eventId}`)
        const data = await response.json()
        if (data.success) {
          setEvent(data.data)

          // Check pass validation if user is logged in and event requires pass
          if (user && userData && (data.data.category === "Technical" || data.data.category === "Cultural")) {
            checkPassValidity(data.data)
          }

          // Check if user is already registered for this event
          if (user && userData) {
            checkExistingRegistration()

            // Check for existing team room if it's a team event
            if (data.data.participationType === "Team") {
              checkExistingTeamRoom()
            }
          }
        }
      } catch (error) {
        console.error("Error fetching event:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEvent()
  }, [eventId, user, userData])

  // Check if user is already registered for this event
  const checkExistingRegistration = async () => {
    if (!userData) return

    try {
      const token = localStorage.getItem("accessToken")
      const response = await fetch(`/api/registrations?eventId=${eventId}&userId=${userData.id}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      })

      const data = await response.json()
      if (data.success && data.data && data.data.length > 0) {
        // Check if any registration is active
        const activeRegistration = data.data.find((reg: any) => reg.status === "active")
        setIsAlreadyRegistered(!!activeRegistration)
      }
    } catch (error) {
      console.error("Error checking registration:", error)
    }
  }

  // Check if user has an existing team room for this event (Requirements: 3.3)
  const checkExistingTeamRoom = async () => {
    if (!userData) return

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

      let url = `/api/team-rooms?eventId=${eventId}`
      if (!token && googleId) {
        url = `/api/team-rooms?eventId=${eventId}&googleId=${encodeURIComponent(googleId)}`
      } else if (!token && userData?.id) {
        url = `/api/team-rooms?eventId=${eventId}&userId=${userData.id}`
      }

      const response = await fetch(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      })

      const data = await response.json()
      if (data.success && data.data && data.data.length > 0) {
        // Find a pending team room for this event
        const pendingRoom = data.data.find((room: TeamRoomData) => room.status === "pending")
        if (pendingRoom) {
          setExistingTeamRoom(pendingRoom)
        }
      }
    } catch (error) {
      console.error("Error checking team room:", error)
    }
  }

  // Handle team room creation (Requirements: 3.1, 3.2, 3.3, 3.5)
  const handleCreateTeam = async () => {
    if (!event || !user || !userData) {
      // Redirect to login if not authenticated (Requirement 3.1)
      window.location.href = `/public/auth/login?redirect=/public/events/${eventId}`
      return
    }

    // Check pass validation for Technical/Cultural events (Requirement 3.2)
    if ((event.category === "Technical" || event.category === "Cultural") && !passValidation?.valid) {
      setRegistrationStatus({
        success: false,
        message: passValidation?.reason || "You need a valid pass to create a team for this event",
      })
      return
    }

    setIsCreatingTeam(true)
    setRegistrationStatus(null)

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

      let url = "/api/team-rooms"
      if (!token && userData?.id) {
        url = `/api/team-rooms?userId=${userData.id}`
      } else if (!token && googleId) {
        url = `/api/team-rooms?googleId=${encodeURIComponent(googleId)}`
      }

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          eventId: parseInt(eventId),
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Team room created successfully (Requirement 3.3, 3.5)
        setTeamRoom(data.data)
        setRegistrationStatus({
          success: true,
          message: "Team created! Share the invite link with your team members.",
        })
      } else {
        // Handle specific error cases
        if (data.existingRoomCode) {
          // User already has a pending team
          setExistingTeamRoom({
            id: "",
            roomCode: data.existingRoomCode,
            inviteLink: data.inviteLink,
            memberCount: 1,
            status: "pending",
            event: {
              id: parseInt(eventId),
              name: event.name,
              minTeamMembers: event.minTeamMembers || 2,
              maxTeamMembers: event.maxTeamMembers || 10,
            },
          })
          setRegistrationStatus({
            success: false,
            message: "You already have a pending team for this event.",
          })
        } else if (data.requiresPass) {
          setRegistrationStatus({
            success: false,
            message: data.error || "You need a valid pass to create a team for this event",
          })
        } else {
          setRegistrationStatus({
            success: false,
            message: data.error || "Failed to create team. Please try again.",
          })
        }
      }
    } catch (error) {
      console.error("Error creating team:", error)
      setRegistrationStatus({
        success: false,
        message: "An error occurred. Please try again.",
      })
    } finally {
      setIsCreatingTeam(false)
    }
  }

  // Copy invite link to clipboard (Requirement 3.5)
  const copyInviteLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link)
      setCopiedInviteLink(true)
      setTimeout(() => setCopiedInviteLink(false), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  // Navigate to team room management page
  const goToTeamRoom = (roomCode: string) => {
    router.push(`/team/${roomCode}`)
  }

  const checkPassValidity = async (_eventData: Event) => {
    if (!user || !userData) return

    setCheckingPass(true)
    try {
      const token = localStorage.getItem("accessToken")
      const response = await fetch("/api/passes/validate", {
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

      const data = await response.json()
      if (data.success) {
        setPassValidation({
          valid: data.valid,
          reason: data.reason,
        })
      }
    } catch (error) {
      console.error("Error checking pass:", error)
    } finally {
      setCheckingPass(false)
    }
  }

  // Handle solo event registration (Requirements: 2.1, 2.2, 2.3, 2.5, 2.6)
  const handleSoloRegistration = async () => {
    if (!event || !user || !userData) {
      // Redirect to login if not authenticated (Requirement 2.1)
      window.location.href = `/public/auth/login?redirect=/public/events/${eventId}`
      return
    }

    // Check pass validation for Technical/Cultural events (Requirement 2.2, 2.5)
    if ((event.category === "Technical" || event.category === "Cultural") && !passValidation?.valid) {
      setRegistrationStatus({
        success: false,
        message: passValidation?.reason || "You need a valid pass to register for this event",
      })
      return
    }

    setIsRegistering(true)
    setRegistrationStatus(null)

    try {
      const token = localStorage.getItem("accessToken")
      const response = await fetch("/api/registrations", {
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

      const data = await response.json()

      if (data.success) {
        // Registration successful (Requirement 2.3)
        setRegistrationStatus({
          success: true,
          message: "Registration successful! You are now registered for this event.",
        })
        setIsAlreadyRegistered(true)

        // Update local event participant count
        if (event) {
          setEvent({
            ...event,
            participants: (event.participants || 0) + 1,
          })
        }
      } else {
        // Handle specific error cases
        if (data.requiresPass) {
          // Pass validation failed (Requirement 2.5)
          setRegistrationStatus({
            success: false,
            message: data.error || "You need a valid pass to register for this event",
          })
        } else if (response.status === 409) {
          // Capacity reached (Requirement 2.6) or already registered
          setRegistrationStatus({
            success: false,
            message: data.error || "Registration failed",
          })
          if (data.error?.includes("Already registered")) {
            setIsAlreadyRegistered(true)
          }
        } else if (data.isTeamEvent) {
          // Team event - redirect to team registration
          setRegistrationStatus({
            success: false,
            message: "This is a team event. Please create or join a team to register.",
          })
        } else {
          setRegistrationStatus({
            success: false,
            message: data.error || "Registration failed. Please try again.",
          })
        }
      }
    } catch (error) {
      console.error("Error registering:", error)
      setRegistrationStatus({
        success: false,
        message: "An error occurred. Please try again.",
      })
    } finally {
      setIsRegistering(false)
    }
  }

  const handleRegister = () => {
    if (!event) return

    // For solo events, use inline registration
    if (event.participationType === "Solo") {
      handleSoloRegistration()
    } else {
      // For team events, redirect to team registration page
      window.location.href = `/public/register/${eventId}`
    }
  }

  if (loading) {
    return (
      <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
        <div className="max-w-4xl mx-auto text-center py-12">
          <p className="text-muted-foreground">Loading event details...</p>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
        <div className="max-w-4xl mx-auto text-center py-12">
          <p className="text-muted-foreground">Event not found</p>
          <Link href="/events">
            <Button className="mt-4">Back to Events</Button>
          </Link>
        </div>
      </div>
    )
  }

  const heroImage = event.heroImage || event.image || "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg"
  const primaryColor = event.primaryColor || "#2563eb"
  const secondaryColor = event.secondaryColor || "#7c3aed"
  const ctaButtonColor = event.ctaButtonColor || primaryColor
  const ctaText = event.ctaText || "Register Now"
  const feeDisplay = Number(event.fee) === 0 ? "Free" : `₹${event.fee}`

  // Determine which tabs to show
  const tabsToShow = []
  tabsToShow.push({ value: "overview", label: "Overview" })
  if (event.showRules && Array.isArray(event.rules) && event.rules.length > 0) {
    tabsToShow.push({ value: "rules", label: "Rules" })
  }
  if (event.showSchedule && Array.isArray(event.schedule) && event.schedule.length > 0) {
    tabsToShow.push({ value: "schedule", label: "Schedule" })
  }

  return (
    <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
      <MagicalCursor />
      <style jsx>{`
        :root {
          --event-primary: ${primaryColor};
          --event-secondary: ${secondaryColor};
        }
      `}</style>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Back Button */}
        <Link
          href="/public/events"
          className="fixed top-6 left-6 z-[10001] flex items-center gap-2 text-[#d4c5a9] hover:text-[#c9a227] transition-colors duration-300 group cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="text-sm font-medium tracking-wide">Back to Events</span>
        </Link>

        {/* Hero Section */}
        <div className="space-y-6">
          <div className="relative h-96 rounded-2xl overflow-hidden">
            <img src={heroImage} alt={event.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <p
                  className="text-sm font-semibold mb-2"
                  style={{ color: `rgba(${hexToRgb(primaryColor)}, 0.8)` }}
                >
                  {event.category}
                </p>
                <h1 className="text-4xl font-bold text-white">{event.name}</h1>
              </div>
              <Button
                size="icon"
                variant="outline"
                onClick={() => setIsFavorite(!isFavorite)}
                className="bg-white/20 border-white/30 backdrop-blur-sm"
              >
                <Heart className={`w-5 h-5 ${isFavorite ? "fill-red-500 text-red-500" : "text-white"}`} />
              </Button>
            </div>
          </div>

          {/* Key Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Date & Time</p>
              <p className="font-semibold text-foreground">{event.date}</p>
              <p className="text-sm text-muted-foreground">{event.time}</p>
            </Card>
            {event.location && (
              <Card className="p-4">
                <p className="text-sm text-muted-foreground mb-1">Location</p>
                <p className="font-semibold text-foreground flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> {event.location}
                </p>
              </Card>
            )}
            <Card className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Registration</p>
              <p className="font-semibold text-foreground">
                {event.participants || 0}/{event.capacity}
              </p>
              <div className="w-full bg-muted rounded-full h-2 mt-2">
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${((event.participants || 0) / event.capacity) * 100}%`,
                    backgroundColor: primaryColor,
                  }}
                />
              </div>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Fee</p>
              <p className="font-semibold text-foreground text-2xl text-green-600">{feeDisplay}</p>
            </Card>
          </div>

          {/* Pass Requirement Notice */}
          {(event.category === "Technical" || event.category === "Cultural") && (
            <Card className="p-6 border-blue-200 bg-blue-50 dark:bg-blue-950">
              <div className="flex items-start gap-4">
                <Ticket className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-2">Pass Required</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    This event requires a {event.category} pass. {event.day && `This is a Day ${event.day} event.`}
                  </p>

                  {user && userData ? (
                    checkingPass ? (
                      <Badge variant="outline" className="bg-white">Checking pass...</Badge>
                    ) : passValidation?.valid ? (
                      <Badge className="bg-green-600 text-white">✓ You have a valid pass</Badge>
                    ) : (
                      <div className="space-y-2">
                        <Badge variant="destructive" className="flex items-center gap-1 w-fit">
                          <AlertCircle className="w-3 h-3" />
                          {passValidation?.reason || "Pass required"}
                        </Badge>
                        <Link href="/public/passes">
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                            <Ticket className="w-4 h-4 mr-2" />
                            Buy Pass
                          </Button>
                        </Link>
                      </div>
                    )
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Login to check your pass status</p>
                      <Link href="/public/auth/login">
                        <Button size="sm" variant="outline">Login</Button>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Coordinator Info */}
          {((event as any).coordinatorName || (event as any).coordinatorPhone) && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-3">Event Coordinator</h3>
              <div className="space-y-2">
                {(event as any).coordinatorName && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Name:</span>
                    <span className="text-sm font-medium text-foreground">{(event as any).coordinatorName}</span>
                  </div>
                )}
                {(event as any).coordinatorPhone && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Phone:</span>
                    <span className="text-sm font-medium text-foreground">{(event as any).coordinatorPhone}</span>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${tabsToShow.length}, 1fr)` }}>
            {tabsToShow.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">About This Event</h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">{event.description}</p>

              {/* Custom Sections */}
              {Array.isArray(event.customSections) && event.customSections.length > 0 && (
                <div className="space-y-6 mb-6">
                  {(event.customSections as any[])
                    .sort((a, b) => a.order - b.order)
                    .map((section, index) => (
                      <div key={index} className="pt-6 border-t border-border">
                        <h3 className="text-xl font-bold text-foreground mb-3">{section.title}</h3>
                        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                          {section.content}
                        </p>
                      </div>
                    ))}
                </div>
              )}

              {/* Statistics - Only show if enabled */}
              {event.showStats && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Participants</p>
                    <p className="text-2xl font-bold text-foreground flex items-center gap-2">
                      <Users className="w-6 h-6" style={{ color: primaryColor }} />
                      {event.participants || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Capacity</p>
                    <p className="text-2xl font-bold text-foreground">{event.capacity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Available Spots</p>
                    <p className="text-2xl font-bold text-green-600">
                      {event.capacity - (event.participants || 0)}
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </TabsContent>

          {event.showRules && Array.isArray(event.rules) && event.rules.length > 0 && (
            <TabsContent value="rules" className="space-y-4">
              <Card className="p-8">
                <h2 className="text-2xl font-bold text-foreground mb-6">Event Rules & Guidelines</h2>
                <div className="space-y-3">
                  {(event.rules as string[]).map((rule, index) => (
                    <div key={index} className="flex gap-4 items-start">
                      <div
                        className="w-6 h-6 rounded-full text-white flex items-center justify-center flex-shrink-0 text-sm font-semibold"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {index + 1}
                      </div>
                      <p className="text-foreground pt-0.5">{rule}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>
          )}

          {event.showSchedule && Array.isArray(event.schedule) && event.schedule.length > 0 && (
            <TabsContent value="schedule" className="space-y-4">
              <Card className="p-8">
                <h2 className="text-2xl font-bold text-foreground mb-6">Event Schedule</h2>
                <div className="space-y-4">
                  {(event.schedule as any[]).map((item, index) => (
                    <div
                      key={index}
                      className="flex gap-6 items-start pb-4 border-b border-border last:border-0 last:pb-0"
                    >
                      <div className="flex flex-col items-center">
                        <Clock className="w-5 h-5 mb-2" style={{ color: primaryColor }} />
                        <p className="font-semibold text-foreground text-sm whitespace-nowrap">{item.time}</p>
                      </div>
                      <p className="text-muted-foreground flex-1 pt-0.5">{item.event}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>
          )}
        </Tabs>

        {/* Registration Status Message */}
        {registrationStatus && (
          <Card
            className={`p-4 ${registrationStatus.success
              ? "border-green-200 bg-green-50 dark:bg-green-950"
              : "border-red-200 bg-red-50 dark:bg-red-950"
              }`}
          >
            <div className="flex items-center gap-3">
              {registrationStatus.success ? (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              )}
              <p
                className={`text-sm font-medium ${registrationStatus.success ? "text-green-800 dark:text-green-200" : "text-red-800 dark:text-red-200"
                  }`}
              >
                {registrationStatus.message}
              </p>
            </div>
          </Card>
        )}

        {/* Team Room Created/Existing Section (Requirements: 3.5) */}
        {(teamRoom || existingTeamRoom) && event.participationType === "Team" && (
          <Card className="p-6 border-green-200 bg-green-50 dark:bg-green-950">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <Users className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {teamRoom ? "Team Created!" : "Your Team"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Share this invite link with your team members to join your team.
                  </p>

                  {/* Invite Link Display */}
                  <div className="flex items-center gap-2 p-3 bg-white dark:bg-gray-800 rounded-lg border">
                    <code className="flex-1 text-sm text-foreground truncate">
                      {teamRoom?.inviteLink || existingTeamRoom?.inviteLink}
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyInviteLink(teamRoom?.inviteLink || existingTeamRoom?.inviteLink || "")}
                      className="flex-shrink-0"
                    >
                      {copiedInviteLink ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-1 text-green-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <CopyIcon className="w-4 h-4 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Team Info */}
                  <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                    <span>
                      Members: {teamRoom?.memberCount || existingTeamRoom?.memberCount || 1} / {event.maxTeamMembers || 10}
                    </span>
                    <span>
                      Min required: {event.minTeamMembers || 2}
                    </span>
                  </div>

                  {/* Manage Team Button */}
                  <Button
                    onClick={() => goToTeamRoom(teamRoom?.roomCode || existingTeamRoom?.roomCode || "")}
                    className="mt-4"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Manage Team
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Registration Section */}
        <Card
          className="p-8"
          style={{
            background: `linear-gradient(to right, ${primaryColor}15, ${secondaryColor}15)`,
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              {isAlreadyRegistered ? (
                <>
                  <h3 className="text-xl font-bold text-foreground mb-1 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    You're registered!
                  </h3>
                  <p className="text-muted-foreground">
                    You have successfully registered for this event
                  </p>
                </>
              ) : teamRoom || existingTeamRoom ? (
                <>
                  <h3 className="text-xl font-bold text-foreground mb-1 flex items-center gap-2">
                    <Users className="w-5 h-5" style={{ color: primaryColor }} />
                    Team Created
                  </h3>
                  <p className="text-muted-foreground">
                    Invite team members and finalize registration when ready
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-xl font-bold text-foreground mb-1">Ready to participate?</h3>
                  <p className="text-muted-foreground">
                    {event.participationType === "Team"
                      ? `Create a team (${event.minTeamMembers || 2}-${event.maxTeamMembers || 10} members)`
                      : `Join ${event.participants || 0} participants already registered`
                    }
                  </p>
                </>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="lg">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              {isAlreadyRegistered ? (
                <Button
                  size="lg"
                  disabled
                  className="text-white bg-green-600"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Registered
                </Button>
              ) : event.participationType === "Solo" ? (
                <Button
                  onClick={handleRegister}
                  size="lg"
                  disabled={isRegistering || (event.participants || 0) >= event.capacity}
                  className="text-white"
                  style={{ backgroundColor: ctaButtonColor }}
                >
                  {isRegistering ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Registering...
                    </>
                  ) : (event.participants || 0) >= event.capacity ? (
                    "Event Full"
                  ) : !user ? (
                    "Login to Register"
                  ) : (event.category === "Technical" || event.category === "Cultural") && !passValidation?.valid ? (
                    "Pass Required"
                  ) : (
                    ctaText
                  )}
                </Button>
              ) : teamRoom || existingTeamRoom ? (
                <Button
                  onClick={() => goToTeamRoom(teamRoom?.roomCode || existingTeamRoom?.roomCode || "")}
                  size="lg"
                  className="text-white"
                  style={{ backgroundColor: ctaButtonColor }}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Manage Team
                </Button>
              ) : (
                <Button
                  onClick={handleCreateTeam}
                  size="lg"
                  disabled={isCreatingTeam || (event.participants || 0) >= event.capacity}
                  className="text-white"
                  style={{ backgroundColor: ctaButtonColor }}
                >
                  {isCreatingTeam ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Team...
                    </>
                  ) : (event.participants || 0) >= event.capacity ? (
                    "Event Full"
                  ) : !user ? (
                    "Login to Create Team"
                  ) : (event.category === "Technical" || event.category === "Cultural") && !passValidation?.valid ? (
                    "Pass Required"
                  ) : (
                    <>
                      <Users className="w-4 h-4 mr-2" />
                      Create Team
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

// Helper function to convert hex to rgb
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : "37, 99, 235"
}
