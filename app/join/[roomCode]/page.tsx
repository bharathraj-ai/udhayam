"use client"

import { useState, useEffect, use } from "react"
import React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  Users, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Calendar,
  Clock,
  UserPlus,
  Ticket
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

interface TeamRoomData {
  id: string
  roomCode: string
  status: "pending" | "completed" | "cancelled"
  memberCount: number
  leaderId: number
  event: {
    id: number
    name: string
    category: string
    date: string
    time: string
    minTeamMembers: number
    maxTeamMembers: number
  }
  leader: {
    id: number
    fullName: string | null
    email: string
  }
  userRequestStatus?: "pending" | "accepted" | "rejected" | null
}

interface PageProps {
  params: Promise<{ roomCode: string }>
}

// Wrapper to unwrap params before component renders
// This prevents React DevTools from trying to serialize the Promise
function JoinTeamPageContent({ roomCode }: { roomCode: string }) {
  const { user, userData, loading: authLoading } = useAuth()
  const router = useRouter()
  
  const [teamRoom, setTeamRoom] = useState<TeamRoomData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isJoining, setIsJoining] = useState(false)
  const [joinStatus, setJoinStatus] = useState<{
    success: boolean
    message: string
  } | null>(null)
  const [passValidation, setPassValidation] = useState<{ valid: boolean; reason?: string } | null>(null)
  const [checkingPass, setCheckingPass] = useState(false)

  // Redirect to login if not authenticated when trying to access join page
  useEffect(() => {
    if (!authLoading && !user && !userData) {
      // Store the current URL to redirect back after login
      const redirectUrl = `/join/${roomCode}`
      router.push(`/public/auth/login?redirect=${encodeURIComponent(redirectUrl)}`)
      return
    }
  }, [authLoading, user, userData, roomCode, router])

  // Fetch team room data (Requirement 4.3)
  useEffect(() => {
    // Don't fetch if we're redirecting to login
    if (authLoading || (!user && !userData)) {
      return
    }

    const fetchTeamRoom = async () => {
      try {
        const token = localStorage.getItem("accessToken")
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
        
        let url = `/api/team-rooms?roomCode=${roomCode}`
        if (googleId) {
          url = `/api/team-rooms?roomCode=${roomCode}&googleId=${encodeURIComponent(googleId)}`
        } else if (userData?.id) {
          url = `/api/team-rooms?roomCode=${roomCode}&userId=${userData.id}`
        }
        
        const headers: Record<string, string> = {}
        if (token) {
          headers.Authorization = `Bearer ${token}`
        }
        
        const response = await fetch(url, {
          headers,
        })

        const data = await response.json()

        if (data.success) {
          setTeamRoom(data.data)
          
          // Check if user already has a pending request
          if (data.data.userRequestStatus === "pending") {
            setJoinStatus({
              success: true,
              message: "Request sent! Waiting for team leader approval.",
            })
          }
          
          // Check pass validation if user is logged in and event requires pass (Requirement 4.2)
          if (user && userData && 
              (data.data.event.category === "Technical" || data.data.event.category === "Cultural")) {
            checkPassValidity(data.data.event.id)
          }
        } else {
          // If unauthorized, redirect to login
          if (data.error === "Unauthorized" || response.status === 401) {
            const redirectUrl = `/join/${roomCode}`
            router.push(`/public/auth/login?redirect=${encodeURIComponent(redirectUrl)}`)
            return
          }
          setError(data.error || "Team room not found")
        }
      } catch (err) {
        console.error("Error fetching team room:", err)
        setError("Failed to load team room")
      } finally {
        setLoading(false)
      }
    }

    fetchTeamRoom()
  }, [roomCode, user, userData, authLoading, router])

  // Check pass validity (Requirement 4.2)
  const checkPassValidity = async (eventId: number) => {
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
          eventId,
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
    } catch (err) {
      console.error("Error checking pass:", err)
    } finally {
      setCheckingPass(false)
    }
  }

  // Handle join team (Requirements: 4.1, 4.2, 4.4, 4.6, 4.7)
  const handleJoinTeam = async () => {
    // Requirement 4.1: Verify authentication
    if (!user || !userData) {
      router.push(`/public/auth/login?redirect=/join/${roomCode}`)
      return
    }

    if (!teamRoom) return

    // Requirement 4.2: Check pass validation
    if ((teamRoom.event.category === "Technical" || teamRoom.event.category === "Cultural") && 
        !passValidation?.valid) {
      setJoinStatus({
        success: false,
        message: passValidation?.reason || "You need a valid pass to join this team",
      })
      return
    }

    setIsJoining(true)
    setJoinStatus(null)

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
      
      let url = "/api/team-rooms/join"
      if (!token && userData?.id) {
        url = `/api/team-rooms/join?userId=${userData.id}`
      } else if (!token && googleId) {
        url = `/api/team-rooms/join?googleId=${encodeURIComponent(googleId)}`
      }
      
      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          roomCode,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Join request sent
        setJoinStatus({
          success: true,
          message: "Request sent! Waiting for team leader approval.",
        })
        // Refresh team room data to get updated request status
        const refreshResponse = await fetch(url.replace("/api/team-rooms/join", `/api/team-rooms?roomCode=${roomCode}`), {
          headers,
        })
        const refreshData = await refreshResponse.json()
        if (refreshData.success) {
          setTeamRoom(refreshData.data)
        }
      } else {
        // Handle specific error cases (Requirements 4.6, 4.7)
        if (data.requiresPass) {
          setJoinStatus({
            success: false,
            message: data.error || "You need a valid pass to join this team",
          })
        } else {
          setJoinStatus({
            success: false,
            message: data.error || "Failed to join team. Please try again.",
          })
        }
      }
    } catch (err) {
      console.error("Error joining team:", err)
      setJoinStatus({
        success: false,
        message: "An error occurred. Please try again.",
      })
    } finally {
      setIsJoining(false)
    }
  }

  // Check if user is already a member
  const isAlreadyMember = teamRoom?.leaderId === userData?.id
  const hasPendingRequest = teamRoom?.userRequestStatus === "pending"

  // Check if team is full (Requirement 4.6)
  const isTeamFull = teamRoom && teamRoom.memberCount >= teamRoom.event.maxTeamMembers

  // Loading state or redirecting to login
  if (loading || authLoading || (!user && !userData)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center pb-28 md:pb-8">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">
            {(!user && !userData) ? "Redirecting to login..." : "Loading team information..."}
          </p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !teamRoom) {
    return (
      <div className="min-h-screen bg-background py-8 px-4 pb-28 md:pb-8">
        <div className="max-w-2xl mx-auto">
          <Link href="/events">
            <Button variant="outline" className="gap-2 mb-6">
              <ArrowLeft className="w-4 h-4" />
              Back to Events
            </Button>
          </Link>
          
          <Card className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Team Not Found</h1>
            <p className="text-muted-foreground mb-6">
              {error || "The team you're trying to join doesn't exist or the invite link is invalid."}
            </p>
            <Link href="/events">
              <Button>Browse Events</Button>
            </Link>
          </Card>
        </div>
      </div>
    )
  }

  // Team not accepting members
  if (teamRoom.status !== "pending") {
    return (
      <div className="min-h-screen bg-background py-8 px-4 pb-28 md:pb-8">
        <div className="max-w-2xl mx-auto">
          <Link href="/events">
            <Button variant="outline" className="gap-2 mb-6">
              <ArrowLeft className="w-4 h-4" />
              Back to Events
            </Button>
          </Link>
          
          <Card className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">
              {teamRoom.status === "completed" ? "Team Already Registered" : "Team Unavailable"}
            </h1>
            <p className="text-muted-foreground mb-6">
              {teamRoom.status === "completed" 
                ? "This team has already finalized their registration and is no longer accepting new members."
                : "This team is no longer accepting new members."}
            </p>
            <Link href={`/public/events/${teamRoom.event.id}`}>
              <Button>View Event</Button>
            </Link>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4 pb-28 md:pb-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Back Button */}
        <Link href="/events">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Events
          </Button>
        </Link>

        {/* Team Invitation Header */}
        <Card className="p-6">
          <div className="text-center mb-6">
            <UserPlus className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">
              You're Invited to Join a Team!
            </h1>
            <p className="text-muted-foreground">
              {teamRoom.leader.fullName || teamRoom.leader.email} has invited you to join their team
            </p>
          </div>

          {/* Event Info */}
          <div className="bg-muted/50 rounded-lg p-4 mb-6">
            <h2 className="font-semibold text-foreground mb-3">{teamRoom.event.name}</h2>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {teamRoom.event.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {teamRoom.event.time}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {teamRoom.memberCount} / {teamRoom.event.maxTeamMembers} members
              </span>
            </div>
          </div>

          {/* Pass Requirement Notice */}
          {(teamRoom.event.category === "Technical" || teamRoom.event.category === "Cultural") && (
            <div className="mb-6 p-4 border border-blue-200 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="flex items-start gap-3">
                <Ticket className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground mb-1">Pass Required</p>
                  <p className="text-sm text-muted-foreground mb-2">
                    This event requires a {teamRoom.event.category} pass.
                  </p>
                  
                  {authLoading ? (
                    <Badge variant="outline">Loading...</Badge>
                  ) : !user || !userData ? (
                    <p className="text-sm text-muted-foreground">Login to check your pass status</p>
                  ) : checkingPass ? (
                    <Badge variant="outline">Checking pass...</Badge>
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
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Join Status Message */}
        {joinStatus && (
          <Card
            className={`p-4 ${
              joinStatus.success
                ? "border-green-200 bg-green-50 dark:bg-green-950"
                : "border-red-200 bg-red-50 dark:bg-red-950"
            }`}
          >
            <div className="flex items-center gap-3">
              {joinStatus.success ? (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              )}
              <p
                className={`text-sm font-medium ${
                  joinStatus.success 
                    ? "text-green-800 dark:text-green-200" 
                    : "text-red-800 dark:text-red-200"
                }`}
              >
                {joinStatus.message}
              </p>
            </div>
          </Card>
        )}

        {/* Join Action */}
        <Card className="p-6">
          {isAlreadyMember ? (
            <div className="text-center">
              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-foreground mb-2">
                You're the Team Leader!
              </h2>
              <p className="text-muted-foreground mb-4">
                You created this team. Manage your team from the team room page.
              </p>
              <Link href={`/team/${roomCode}`}>
                <Button>
                  <Users className="w-4 h-4 mr-2" />
                  Go to Team Room
                </Button>
              </Link>
            </div>
          ) : isTeamFull ? (
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-foreground mb-2">
                Team is Full
              </h2>
              <p className="text-muted-foreground mb-4">
                This team has reached the maximum of {teamRoom.event.maxTeamMembers} members.
              </p>
              <Link href={`/public/events/${teamRoom.event.id}`}>
                <Button variant="outline">View Event</Button>
              </Link>
            </div>
          ) : !user || !userData ? (
            <div className="text-center">
              <UserPlus className="w-12 h-12 text-primary mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-foreground mb-2">
                Login to Join
              </h2>
              <p className="text-muted-foreground mb-4">
                You need to be logged in to join this team.
              </p>
              <Link href={`/public/auth/login?redirect=/join/${roomCode}`}>
                <Button>
                  Login to Join Team
                </Button>
              </Link>
            </div>
          ) : hasPendingRequest ? (
            <div className="text-center">
              <CheckCircle className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-foreground mb-2">
                Request Sent!
              </h2>
              <p className="text-muted-foreground mb-4">
                Your request to join {teamRoom.leader.fullName || teamRoom.leader.email}'s team has been sent. 
                Waiting for team leader approval.
              </p>
            </div>
          ) : (
            <div className="text-center">
              <h2 className="text-lg font-semibold text-foreground mb-2">
                Ready to Join?
              </h2>
              <p className="text-muted-foreground mb-4">
                Click below to request to join {teamRoom.leader.fullName || teamRoom.leader.email}'s team for {teamRoom.event.name}.
              </p>
              <Button
                onClick={handleJoinTeam}
                disabled={isJoining || 
                  ((teamRoom.event.category === "Technical" || teamRoom.event.category === "Cultural") && 
                   !passValidation?.valid)}
                size="lg"
                className="w-full max-w-xs"
              >
                {isJoining ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending Request...
                  </>
                ) : (teamRoom.event.category === "Technical" || teamRoom.event.category === "Cultural") && 
                   !passValidation?.valid ? (
                  "Pass Required"
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Request to Join
                  </>
                )}
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

// Export wrapper that unwraps params Promise
export default function JoinTeamPage(props: PageProps) {
  const { roomCode } = React.use(props.params)
  return <JoinTeamPageContent roomCode={roomCode} />
}
