"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, LogOut, Ticket, Heart, Trophy, Bell, Calendar, Loader2, CheckCircle2, XCircle, ExternalLink, CheckCircle } from "lucide-react"
import { CopyIcon } from "@/lib/svg-icons"
import { useAuth } from "@/contexts/AuthContext"
import { Badge } from "@/components/ui/badge"

interface DashboardProps {
  onNavigate?: (page: string) => void
}

interface TeamMember {
  id: number
  fullName: string | null
  email: string
}

interface TeamRoomInfo {
  roomCode: string
  leader: {
    id: number
    fullName: string | null
    email: string
  }
  members: TeamMember[]
  memberCount: number
  status?: "pending" | "completed" | "cancelled"
}

interface RegisteredEvent {
  id: number
  name: string
  category: string
  date: string
  time?: string
  status: "Registered" | "Attended" | "Team Forming"
  registrationId: number
  isTeamEvent?: boolean
  teamRoom?: TeamRoomInfo | null
  minTeamMembers?: number | null
  maxTeamMembers?: number | null
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const router = useRouter()
  const { user, userData, logout, refreshToken } = useAuth()
  const [activeTab, setActiveTab] = useState("events")
  const [registeredEvents, setRegisteredEvents] = useState<RegisteredEvent[]>([])
  const [regLoading, setRegLoading] = useState(true)

  const [favoriteEvents, setFavoriteEvents] = useState<Array<{ id: number; name: string; category?: string | null; date?: string | null }>>([])
  const [favLoading, setFavLoading] = useState(false)
  const [passes, setPasses] = useState<Array<{
    id: number
    passType: string
    category: string
    duration: string
    price: number
    validFrom: string
    validUntil: string
    isActive: boolean
  }>>([])
  const [passesLoading, setPassesLoading] = useState(true)
  const [finalizingRoom, setFinalizingRoom] = useState<string | null>(null)
  const [actionStatus, setActionStatus] = useState<Record<string, { type: "success" | "error"; message: string }>>({})
  const [copiedRoom, setCopiedRoom] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  // Load registered events from API
  useEffect(() => {
    const loadRegisteredEvents = async () => {
      if (!user || !userData) {
        setRegLoading(false)
        return
      }

      try {
        setRegLoading(true)
        let accessToken = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null

        // Fetch registrations for the current user
        let regResponse = await fetch(`/api/registrations?userId=${userData.id}`, {
          credentials: "include",
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
        })

        // Handle 401 by attempting token refresh
        if (regResponse.status === 401 && refreshToken) {
          const newToken = await refreshToken()
          if (newToken) {
            // Retry with new token
            regResponse = await fetch(`/api/registrations?userId=${userData.id}`, {
              credentials: "include",
              headers: { Authorization: `Bearer ${newToken}` },
            })
            accessToken = newToken
          }
        }

        if (!regResponse.ok) {
          const errorData = await regResponse.json().catch(() => ({}))
          console.error("Failed to fetch registrations:", regResponse.status, errorData)
          setRegisteredEvents([])
          return
        }

        const regData = await regResponse.json()

        if (regData.success && Array.isArray(regData.data)) {
          // Fetch attendance records to determine status
          let attendanceMap: Record<number, boolean> = {}
          try {
            const attendanceResponse = await fetch(`/api/attendance?userId=${userData.id}`, {
              credentials: "include",
              headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
            })

            if (attendanceResponse.ok) {
              const attendanceData = await attendanceResponse.json()
              if (attendanceData.success && Array.isArray(attendanceData.data)) {
                attendanceData.data.forEach((att: any) => {
                  attendanceMap[att.eventId] = true
                })
              }
            }
          } catch (attErr) {
            console.error("Error fetching attendance:", attErr)
            // Continue without attendance data
          }

          // Transform registrations to registered events format
          const events: RegisteredEvent[] = regData.data
            .filter((reg: any) => reg.status === "active" && reg.event)
            .map((reg: any) => {
              // For pending teams, show "Team Forming" status instead of "Registered"
              const isPendingTeam = reg.teamRoom?.status === "pending"
              const eventStatus = attendanceMap[reg.event.id]
                ? "Attended"
                : (isPendingTeam ? "Team Forming" : "Registered")

              return {
                id: reg.event.id,
                name: reg.event.name,
                category: reg.event.category || "General",
                date: reg.event.date || "TBA",
                time: reg.event.time || undefined,
                status: eventStatus as "Registered" | "Attended" | "Team Forming",
                registrationId: reg.id || 0, // Virtual registration ID for pending teams
                isTeamEvent: reg.event.participationType === "Team",
                teamRoom: reg.teamRoom || null,
                minTeamMembers: reg.event.minTeamMembers ?? null,
                maxTeamMembers: reg.event.maxTeamMembers ?? null,
              }
            })

          setRegisteredEvents(events)
        } else {
          setRegisteredEvents([])
        }
      } catch (err) {
        console.error("Error loading registered events", err)
        setRegisteredEvents([])
      } finally {
        setRegLoading(false)
      }
    }

    loadRegisteredEvents()
  }, [user, userData, refreshToken, refreshKey])

  // Load favorites from API
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setFavLoading(true)
        const accessToken = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
        let googleId: string | null = null
        if (typeof window !== "undefined") {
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
        const url = googleId && !accessToken ? `/api/favorites?googleId=${encodeURIComponent(googleId)}` : "/api/favorites"
        const res = await fetch(url, {
          credentials: "include",
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
        })
        if (res.status === 401) {
          setFavoriteEvents([])
          return
        }
        const data = await res.json()
        if (data?.success && Array.isArray(data.data?.events)) {
          setFavoriteEvents(
            data.data.events.map((e: any) => ({
              id: e.id,
              name: e.name,
              category: e.category,
              date: e.date,
            }))
          )
        }
      } catch (err) {
        console.error("Error loading favorites", err)
      } finally {
        setFavLoading(false)
      }
    }
    loadFavorites()
  }, [])

  // Load passes from API
  useEffect(() => {
    const loadPasses = async () => {
      if (!user || !userData) {
        setPassesLoading(false)
        return
      }

      try {
        setPassesLoading(true)
        let accessToken = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null

        // Get Google ID for Google OAuth users
        let googleId: string | null = null
        if (typeof window !== "undefined" && !accessToken) {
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

        // Build URL with googleId if available and no token
        let url = "/api/passes"
        if (googleId && !accessToken) {
          url = `/api/passes?googleId=${encodeURIComponent(googleId)}`
        } else if (userData?.id && !accessToken) {
          // Fallback to userId if available
          url = `/api/passes?userId=${userData.id}`
        }

        let response = await fetch(url, {
          credentials: "include",
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
        })

        // Handle 401 by attempting token refresh (only for JWT users)
        if (response.status === 401 && refreshToken && accessToken) {
          const newToken = await refreshToken()
          if (newToken) {
            // Retry with new token
            response = await fetch("/api/passes", {
              credentials: "include",
              headers: { Authorization: `Bearer ${newToken}` },
            })
          } else {
            // Refresh failed, user needs to re-authenticate
            console.error("Failed to refresh token")
            setPasses([])
            setPassesLoading(false)
            return
          }
        } else if (response.status === 401 && !accessToken) {
          // For Google users without token, try with userId
          if (userData?.id) {
            response = await fetch(`/api/passes?userId=${userData.id}`, {
              credentials: "include",
            })
          }
        }

        if (!response.ok) {
          console.error("Failed to fetch passes")
          setPasses([])
          return
        }

        const data = await response.json()

        if (data.success && Array.isArray(data.data)) {
          setPasses(data.data.map((pass: any) => ({
            id: pass.id,
            passType: pass.passType,
            category: pass.category,
            duration: pass.duration,
            price: Number(pass.price),
            validFrom: pass.validFrom,
            validUntil: pass.validUntil,
            isActive: pass.isActive,
          })))
        } else {
          setPasses([])
        }
      } catch (err) {
        console.error("Error loading passes", err)
        setPasses([])
      } finally {
        setPassesLoading(false)
      }
    }

    loadPasses()
  }, [user, userData, refreshToken])

  // Passes List Component
  const PassesList = () => {
    if (passesLoading) {
      return (
        <Card className="p-12 text-center backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)]">
          <Loader2 className="w-12 h-12 mx-auto text-muted-foreground opacity-50 mb-4 animate-spin" />
          <p className="text-muted-foreground">Loading passes...</p>
        </Card>
      )
    }

    if (passes.length === 0) {
      return (
        <Card className="p-12 text-center backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)]">
          <Ticket className="w-12 h-12 mx-auto text-muted-foreground opacity-50 mb-4" />
          <p className="text-muted-foreground">No passes purchased yet</p>
          <Link href="/public/passes" className="mt-4 inline-block">
            <Button>Buy Pass</Button>
          </Link>
        </Card>
      )
    }

    const now = new Date()
    const isPassValid = (pass: typeof passes[0]) => {
      const validFrom = new Date(pass.validFrom)
      const validUntil = new Date(pass.validUntil)
      return pass.isActive && now >= validFrom && now <= validUntil
    }

    return (
      <div className="space-y-3">
        {passes.map((pass) => {
          const isValid = isPassValid(pass)
          return (
            <Card key={pass.id} className="p-6 backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)] hover:border-[#c9a227] transition-all">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-[#d4c5a9]">
                      {pass.passType} {pass.category}
                    </h3>
                    <Badge variant={isValid ? "default" : "secondary"}>
                      {isValid ? "Active" : "Expired"}
                    </Badge>
                    <Badge variant="outline">
                      {pass.duration === "OneDay" ? "1 Day" : "2 Days"}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm">
                    <span className="text-muted-foreground">
                      Valid: {new Date(pass.validFrom).toLocaleDateString()} - {new Date(pass.validUntil).toLocaleDateString()}
                    </span>
                    <span className="font-semibold text-foreground">₹{pass.price}</span>
                  </div>
                </div>
                <div className="flex items-center">
                  {isValid ? (
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  ) : (
                    <XCircle className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    )
  }

  const handleFinalizeTeam = async (roomCode: string) => {
    setFinalizingRoom(roomCode)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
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

      let url = "/api/team-rooms/finalize"
      if (!token && userData?.id) {
        url = `/api/team-rooms/finalize?userId=${userData.id}`
      } else if (!token && googleId) {
        url = `/api/team-rooms/finalize?googleId=${encodeURIComponent(googleId)}`
      }

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({ roomCode }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data.success) {
        setActionStatus((prev) => ({
          ...prev,
          [roomCode]: { type: "error", message: data.error || "Failed to finalize team" },
        }))
        return
      }

      setActionStatus((prev) => ({
        ...prev,
        [roomCode]: { type: "success", message: "Team finalized successfully" },
      }))
      setRefreshKey((key) => key + 1)
    } catch (err: any) {
      setActionStatus((prev) => ({
        ...prev,
        [roomCode]: { type: "error", message: err?.message || "Failed to finalize team" },
      }))
    } finally {
      setFinalizingRoom(null)
    }
  }

  const handleCopyInviteLink = async (roomCode: string) => {
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : ""
      const link = `${origin}/join/${roomCode}`
      await navigator.clipboard.writeText(link)
      setCopiedRoom(roomCode)
      setActionStatus((prev) => ({
        ...prev,
        [roomCode]: { type: "success", message: "Invite link copied" },
      }))
      setTimeout(() => setCopiedRoom(null), 1500)
    } catch (err: any) {
      setActionStatus((prev) => ({
        ...prev,
        [roomCode]: { type: "error", message: err?.message || "Failed to copy invite link" },
      }))
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/public")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  if (!userData) {
    return null
  }

  const stats = [
    { label: "Events Registered", value: registeredEvents.length, icon: Ticket },
    { label: "Events Attended", value: registeredEvents.filter((e) => e.status === "Attended").length, icon: Trophy },
  ]

  return (
    <>
      {/* Background is handled by parent page wrapper (.magical-bg) */}
      <div className="flex-1 py-8 px-4 md:px-8 lg:px-12 pb-28 relative z-10">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-[#c9a227] tracking-wide">Welcome, {userData.fullName || userData.displayName || "User"}!</h1>
              <p className="text-[#8b7355] mt-2">
                {userData.collegeName} • {userData.department}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => onNavigate?.("profile")}
              >
                <Settings className="w-5 h-5" />
              </Button>
              <Button onClick={handleLogout} variant="outline" size="icon">
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <Card key={index} className="p-6 backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)] hover:border-[#c9a227] transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#8b7355] font-medium uppercase tracking-wider">{stat.label}</p>
                      <p className="text-3xl font-bold text-[#c9a227] mt-2 drop-shadow-[0_0_10px_rgba(201,162,39,0.3)]">{stat.value}</p>
                    </div>
                    <Icon className="w-12 h-12 text-[#c9a227] opacity-20" />
                  </div>
                </Card>
              )
            })}
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-[rgba(13,19,33,0.8)] border border-[rgba(201,162,39,0.2)]">
              <TabsTrigger value="events" className="data-[state=active]:bg-[rgba(201,162,39,0.1)] data-[state=active]:text-[#c9a227] data-[state=active]:shadow-[0_0_10px_rgba(201,162,39,0.3)] text-[#8b7355] hover:text-[#c9a227] transition-all">My Events</TabsTrigger>
              <TabsTrigger value="passes" className="data-[state=active]:bg-[rgba(201,162,39,0.1)] data-[state=active]:text-[#c9a227] data-[state=active]:shadow-[0_0_10px_rgba(201,162,39,0.3)] text-[#8b7355] hover:text-[#c9a227] transition-all">My Passes</TabsTrigger>
              <TabsTrigger value="favorites" className="data-[state=active]:bg-[rgba(201,162,39,0.1)] data-[state=active]:text-[#c9a227] data-[state=active]:shadow-[0_0_10px_rgba(201,162,39,0.3)] text-[#8b7355] hover:text-[#c9a227] transition-all">Favorites</TabsTrigger>
            </TabsList>

            {/* My Events Tab */}
            <TabsContent value="events" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-[#c9a227]">My Registered Events</h2>
                <Link href="/public/events">
                  <Button className="bg-[rgba(201,162,39,0.1)] text-[#c9a227] border border-[rgba(201,162,39,0.5)] hover:bg-[rgba(201,162,39,0.2)] hover:text-[#d4af37] backdrop-blur-sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    Browse More Events
                  </Button>
                </Link>
              </div>
              {regLoading ? (
                <Card className="p-12 text-center backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)]">
                  <Loader2 className="w-12 h-12 mx-auto text-muted-foreground opacity-50 mb-4 animate-spin" />
                  <p className="text-muted-foreground">Loading registered events...</p>
                </Card>
              ) : registeredEvents.length === 0 ? (
                <Card className="p-12 text-center backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)]">
                  <Calendar className="w-12 h-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                  <p className="text-muted-foreground">No registered events yet</p>
                  <Link href="/public/events" className="mt-4 inline-block">
                    <Button>Explore Events</Button>
                  </Link>
                </Card>
              ) : (
                <div className="space-y-3">
                  {registeredEvents.map((event) => {
                    const isLeader = event.teamRoom?.leader?.id === userData.id
                    const minMembersRequired = event.minTeamMembers || 2
                    const memberCount = event.teamRoom?.memberCount || 0
                    const canFinalizeTeam =
                      event.teamRoom?.status === "pending" && memberCount >= minMembersRequired && isLeader
                    const statusForBadge = event.status

                    return (
                      <Card key={event.id} className="p-6 backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)] hover:border-[#c9a227] hover:bg-[rgba(13,19,33,0.5)] transition-all duration-300">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-semibold text-[#d4c5a9]">{event.name}</h3>
                              {event.isTeamEvent && (
                                <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                                  Team Event
                                </Badge>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-3 mt-2">
                              <span className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded-full">
                                {event.category}
                              </span>
                              <span className="text-sm text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-4 h-4" /> {event.date}{event.time ? ` • ${event.time}` : ""}
                              </span>
                              <span
                                className={`text-sm px-3 py-1 rounded-full ${statusForBadge === "Attended"
                                  ? "bg-green-50 text-green-600"
                                  : statusForBadge === "Team Forming"
                                    ? "bg-orange-50 text-orange-600"
                                    : "bg-yellow-50 text-yellow-600"
                                  }`}
                              >
                                {statusForBadge}
                              </span>
                            </div>
                            {event.isTeamEvent && event.teamRoom && (
                              <div
                                className={`mt-4 p-4 rounded-lg border ${event.teamRoom.status === "pending"
                                  ? "bg-yellow-50 border-yellow-200"
                                  : "bg-purple-50 border-purple-200"
                                  }`}
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  <Trophy
                                    className={`w-4 h-4 ${event.teamRoom?.status === "pending" ? "text-yellow-600" : "text-purple-600"
                                      }`}
                                  />
                                  <span
                                    className={`text-sm font-semibold ${event.teamRoom?.status === "pending" ? "text-yellow-900" : "text-purple-900"
                                      }`}
                                  >
                                    Team Information
                                    {event.teamRoom?.status === "pending" && (
                                      <Badge
                                        variant="outline"
                                        className="ml-2 bg-yellow-100 text-yellow-700 border-yellow-300"
                                      >
                                        Forming
                                      </Badge>
                                    )}
                                  </span>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div>
                                    <span
                                      className={`font-medium ${event.teamRoom?.status === "pending" ? "text-yellow-700" : "text-purple-700"
                                        }`}
                                    >
                                      Room Code:{" "}
                                    </span>
                                    <span
                                      className={`font-mono ${event.teamRoom?.status === "pending" ? "text-yellow-900" : "text-purple-900"
                                        }`}
                                    >
                                      {event.teamRoom?.roomCode}
                                    </span>
                                  </div>
                                  <div>
                                    <span
                                      className={`font-medium ${event.teamRoom?.status === "pending" ? "text-yellow-700" : "text-purple-700"
                                        }`}
                                    >
                                      Team Leader:{" "}
                                    </span>
                                    <span
                                      className={
                                        event.teamRoom?.status === "pending" ? "text-yellow-900" : "text-purple-900"
                                      }
                                    >
                                      {event.teamRoom?.leader.fullName || event.teamRoom?.leader.email}
                                    </span>
                                  </div>
                                  <div>
                                    <span
                                      className={`font-medium ${event.teamRoom?.status === "pending" ? "text-yellow-700" : "text-purple-700"
                                        }`}
                                    >
                                      Team Members ({event.teamRoom?.memberCount}):{" "}
                                    </span>
                                    <span
                                      className={
                                        event.teamRoom?.status === "pending" ? "text-yellow-900" : "text-purple-900"
                                      }
                                    >
                                      {event.teamRoom?.members.map((m: TeamMember, idx: number) => (
                                        <span key={m.id}>
                                          {m.fullName || m.email}
                                          {idx < event.teamRoom!.members.length - 1 && ", "}
                                        </span>
                                      ))}
                                    </span>
                                  </div>
                                  {event.teamRoom?.status === "pending" && (
                                    <div className="mt-3 pt-3 border-t border-yellow-300">
                                      <p className="text-yellow-800 text-xs italic">
                                        ⚠️ Team registration is pending. Wait for the team leader to finalize the team.
                                      </p>
                                    </div>
                                  )}
                                </div>

                                {isLeader && (
                                  <div className="mt-4 space-y-2">
                                    <div className="flex flex-wrap gap-2">
                                      <Button
                                        size="sm"
                                        onClick={() => handleFinalizeTeam(event.teamRoom!.roomCode)}
                                        disabled={!canFinalizeTeam || finalizingRoom === event.teamRoom?.roomCode}
                                      >
                                        {finalizingRoom === event.teamRoom?.roomCode ? (
                                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        ) : (
                                          <CheckCircle className="w-4 h-4 mr-2" />
                                        )}
                                        Finalize Team
                                        {!canFinalizeTeam && event.teamRoom?.status === "pending" && (
                                          <span className="ml-2 text-xs text-muted-foreground">
                                            {memberCount}/{minMembersRequired}
                                          </span>
                                        )}
                                      </Button>

                                      <Button asChild variant="outline" size="sm">
                                        <Link href={`/team/${event.teamRoom?.roomCode}`}>
                                          <ExternalLink className="w-4 h-4 mr-2" />
                                          View Team Room
                                        </Link>
                                      </Button>

                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleCopyInviteLink(event.teamRoom!.roomCode)}
                                      >
                                        <CopyIcon className="w-4 h-4 mr-2" />
                                        {copiedRoom === event.teamRoom?.roomCode ? "Copied!" : "Copy Invite"}
                                      </Button>
                                    </div>

                                    {memberCount < minMembersRequired && event.teamRoom?.status === "pending" && (
                                      <p className="text-xs text-muted-foreground">
                                        Need {minMembersRequired - memberCount} more member(s) to finalize.
                                      </p>
                                    )}

                                    {actionStatus[event.teamRoom?.roomCode || ""]?.message && (
                                      <p
                                        className={`text-sm ${actionStatus[event.teamRoom?.roomCode || ""]?.type === "success"
                                          ? "text-green-600"
                                          : "text-red-600"
                                          }`}
                                      >
                                        {actionStatus[event.teamRoom?.roomCode || ""]?.message}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Ticket className="w-4 h-4 mr-1" /> Pass
                            </Button>
                          </div>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              )}
            </TabsContent>

            {/* Passes Tab */}
            <TabsContent value="passes" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-[#c9a227]">My Passes</h2>
                <Link href="/public/passes">
                  <Button className="bg-[rgba(201,162,39,0.1)] text-[#c9a227] border border-[rgba(201,162,39,0.5)] hover:bg-[rgba(201,162,39,0.2)] hover:text-[#d4af37] backdrop-blur-sm">
                    <Ticket className="w-4 h-4 mr-2" />
                    Buy Pass
                  </Button>
                </Link>
              </div>
              <PassesList />
            </TabsContent>

            {/* Favorites Tab */}
            <TabsContent value="favorites" className="space-y-4">
              <h2 className="text-2xl font-bold text-[#c9a227] mb-4">Favorite Events</h2>
              {favLoading ? (
                <Card className="p-12 text-center backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)]">
                  <Heart className="w-12 h-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                  <p className="text-muted-foreground">Loading favorites...</p>
                </Card>
              ) : favoriteEvents.length === 0 ? (
                <Card className="p-12 text-center backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)]">
                  <Heart className="w-12 h-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                  <p className="text-muted-foreground">No favorite events yet</p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {favoriteEvents.map((event) => (
                    <Card key={event.id} className="p-6 backdrop-blur-md bg-[rgba(13,19,33,0.3)] border border-[rgba(201,162,39,0.2)] hover:border-[#c9a227] transition-all">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-[#d4c5a9]">{event.name}</h3>
                          <div className="flex flex-wrap gap-3 mt-2">
                            <span className="text-sm bg-purple-50 text-purple-600 px-3 py-1 rounded-full">
                              {event.category}
                            </span>
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <Calendar className="w-4 h-4" /> {event.date || "Date TBA"}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button className="bg-blue-600 hover:bg-blue-700 text-white" size="sm">
                            Register Now
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Digital Pass tab removed */}
          </Tabs>
        </div>
      </div>
    </>
  )
}
