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
  Crown,
  Calendar,
  Clock,
  UserPlus,
  X
} from "lucide-react"
import { WhatsAppIcon, CopyIcon, ShareIcon } from "@/lib/svg-icons"
import { useAuth } from "@/contexts/AuthContext"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface TeamMember {
  id: number
  userId: number
  joinedAt: string
  user: {
    id: number
    fullName: string | null
    email: string
  }
}

interface JoinRequest {
  id: number
  userId: number
  requestedAt: string
  user: {
    id: number
    fullName: string | null
    email: string
  }
}

interface TeamRoomData {
  id: string
  roomCode: string
  status: "pending" | "completed" | "cancelled"
  inviteLink: string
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
  members: TeamMember[]
  pendingRequests?: JoinRequest[]
}

interface PageProps {
  params: Promise<{ roomCode: string }>
}

// Wrapper to unwrap params before component renders
// This prevents React DevTools from trying to serialize the Promise
function TeamRoomPageContent({ roomCode }: { roomCode: string }) {
  const { user, userData, loading: authLoading } = useAuth()
  const router = useRouter()

  const [teamRoom, setTeamRoom] = useState<TeamRoomData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copiedInviteLink, setCopiedInviteLink] = useState(false)
  const [isFinalizing, setIsFinalizing] = useState(false)
  const [showFinalizeDialog, setShowFinalizeDialog] = useState(false)
  const [finalizeStatus, setFinalizeStatus] = useState<{
    success: boolean
    message: string
  } | null>(null)
  const [processingRequest, setProcessingRequest] = useState<number | null>(null)

  // Fetch team room data
  useEffect(() => {
    const fetchTeamRoom = async () => {
      if (authLoading) return

      if (!user || !userData) {
        router.push(`/public/auth/login?redirect=/team/${roomCode}`)
        return
      }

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
        } else {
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

  // Copy invite link to clipboard
  const copyInviteLink = async () => {
    if (!teamRoom?.inviteLink) return

    try {
      await navigator.clipboard.writeText(teamRoom.inviteLink)
      setCopiedInviteLink(true)
      setTimeout(() => setCopiedInviteLink(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  // Share via WhatsApp
  const shareViaWhatsApp = () => {
    if (!teamRoom?.inviteLink) return
    const message = `Join my team for ${teamRoom.event.name}! ${teamRoom.inviteLink}`
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  // Share via native share API or fallback
  const shareViaNative = async () => {
    if (!teamRoom?.inviteLink) return

    const shareData = {
      title: `Join my team for ${teamRoom.event.name}`,
      text: `Join my team for ${teamRoom.event.name}!`,
      url: teamRoom.inviteLink,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        // Fallback to copy if share API not available
        await copyInviteLink()
      }
    } catch (err) {
      // User cancelled or error occurred
      if ((err as Error).name !== 'AbortError') {
        console.error("Failed to share:", err)
      }
    }
  }

  // Check if current user is the team leader
  const isLeader = userData?.id === teamRoom?.leaderId

  // Check if team can be finalized (Requirements: 5.2, 5.6)
  const canFinalize = teamRoom &&
    teamRoom.status === "pending" &&
    teamRoom.memberCount >= (teamRoom.event.minTeamMembers || 2) &&
    isLeader

  // Handle showing finalization confirmation dialog
  const handleFinalizeClick = () => {
    if (!teamRoom || !canFinalize) return
    setShowFinalizeDialog(true)
  }

  // Handle team finalization (Requirements: 5.2, 5.3, 5.6)
  const handleFinalize = async () => {
    if (!teamRoom || !canFinalize) return

    setShowFinalizeDialog(false)
    setIsFinalizing(true)
    setFinalizeStatus(null)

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

      let url = "/api/team-rooms/finalize"
      if (!token && userData?.id) {
        url = `/api/team-rooms/finalize?userId=${userData.id}`
      } else if (!token && googleId) {
        url = `/api/team-rooms/finalize?googleId=${encodeURIComponent(googleId)}`
      }

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          roomCode: teamRoom.roomCode,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setFinalizeStatus({
          success: true,
          message: "Team registration finalized successfully! All members are now registered.",
        })
        // Update local state
        setTeamRoom({
          ...teamRoom,
          status: "completed",
        })
      } else {
        setFinalizeStatus({
          success: false,
          message: data.error || "Failed to finalize registration",
        })
      }
    } catch (err) {
      console.error("Error finalizing:", err)
      setFinalizeStatus({
        success: false,
        message: "An error occurred. Please try again.",
      })
    } finally {
      setIsFinalizing(false)
    }
  }

  // Handle accepting a join request
  const handleAcceptRequest = async (requestId: number) => {
    if (!teamRoom) return
    setProcessingRequest(requestId)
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

      let url = "/api/team-rooms/requests"
      if (!token && userData?.id) {
        url = `/api/team-rooms/requests?userId=${userData.id}`
      } else if (!token && googleId) {
        url = `/api/team-rooms/requests?googleId=${encodeURIComponent(googleId)}`
      }

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          requestId,
          action: "accept",
          roomCode: teamRoom.roomCode,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Refresh team room data
        const refreshResponse = await fetch(`/api/team-rooms?roomCode=${roomCode}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        const refreshData = await refreshResponse.json()
        if (refreshData.success) {
          setTeamRoom(refreshData.data)
        }
      } else {
        setFinalizeStatus({
          success: false,
          message: data.error || "Failed to accept request",
        })
      }
    } catch (err) {
      console.error("Error accepting request:", err)
      setFinalizeStatus({
        success: false,
        message: "An error occurred. Please try again.",
      })
    } finally {
      setProcessingRequest(null)
    }
  }

  // Handle rejecting a join request
  const handleRejectRequest = async (requestId: number) => {
    if (!teamRoom) return
    setProcessingRequest(requestId)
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

      let url = "/api/team-rooms/requests"
      if (!token && userData?.id) {
        url = `/api/team-rooms/requests?userId=${userData.id}`
      } else if (!token && googleId) {
        url = `/api/team-rooms/requests?googleId=${encodeURIComponent(googleId)}`
      }

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          requestId,
          action: "reject",
          roomCode: teamRoom.roomCode,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Refresh team room data
        const refreshResponse = await fetch(`/api/team-rooms?roomCode=${roomCode}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        const refreshData = await refreshResponse.json()
        if (refreshData.success) {
          setTeamRoom(refreshData.data)
        }
      } else {
        setFinalizeStatus({
          success: false,
          message: data.error || "Failed to reject request",
        })
      }
    } catch (err) {
      console.error("Error rejecting request:", err)
      setFinalizeStatus({
        success: false,
        message: "An error occurred. Please try again.",
      })
    } finally {
      setProcessingRequest(null)
    }
  }

  // Loading state
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading team room...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !teamRoom) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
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
              {error || "The team room you're looking for doesn't exist or you don't have access to it."}
            </p>
            <Link href="/events">
              <Button>Browse Events</Button>
            </Link>
          </Card>
        </div>
      </div>
    )
  }

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4 pb-28 md:pb-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Back Button */}
        <Link href={`/public/events/${teamRoom.event.id}`}>
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Event
          </Button>
        </Link>

        {/* Team Header */}
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground mb-1">
                Team for {teamRoom.event.name}
              </h1>
              <p className="text-muted-foreground">
                Room Code: <code className="bg-muted px-2 py-1 rounded">{teamRoom.roomCode}</code>
              </p>
            </div>
            <Badge className={statusColors[teamRoom.status]}>
              {teamRoom.status.charAt(0).toUpperCase() + teamRoom.status.slice(1)}
            </Badge>
          </div>

          {/* Event Info */}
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
        </Card>

        {/* Invite Link Section - Only show for pending teams */}
        {teamRoom.status === "pending" && (
          <Card className="p-4 md:p-6 border-blue-200 bg-blue-50 dark:bg-blue-950">
            <div className="flex items-start gap-3 md:gap-4">
              <UserPlus className="w-5 h-5 md:w-6 md:h-6 text-blue-600 flex-shrink-0 mt-0.5 md:mt-1" />
              <div className="flex-1 min-w-0 flex flex-col">
                <h3 className="text-base md:text-lg font-semibold text-foreground mb-1.5 md:mb-2">
                  Invite Team Members
                </h3>
                <p className="text-xs md:text-sm text-muted-foreground mb-3">
                  Share this link with your team members. They will request to join and you can accept or reject their requests.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={shareViaWhatsApp}
                    className="flex-1 sm:flex-initial justify-center"
                  >
                    <WhatsAppIcon className="w-4 h-4 mr-1.5" />
                    WhatsApp
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={shareViaNative}
                    className="flex-1 sm:flex-initial justify-center"
                  >
                    <ShareIcon className="w-4 h-4 mr-1.5" />
                    Share
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={copyInviteLink}
                    className="flex-1 sm:flex-initial justify-center"
                  >
                    {copiedInviteLink ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-1.5 text-green-600" />
                        <span className="hidden sm:inline">Copied!</span>
                        <span className="sm:hidden">Copied</span>
                      </>
                    ) : (
                      <>
                        <CopyIcon className="w-4 h-4 mr-1.5" />
                        <span className="hidden sm:inline">Copy Link</span>
                        <span className="sm:hidden">Copy</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Pending Join Requests Section - Leader only */}
        {teamRoom.status === "pending" && isLeader && teamRoom.pendingRequests && teamRoom.pendingRequests.length > 0 && (
          <Card className="p-4 md:p-6 border-orange-200 bg-orange-50 dark:bg-orange-950">
            <div className="flex items-start gap-3 md:gap-4">
              <UserPlus className="w-5 h-5 md:w-6 md:h-6 text-orange-600 flex-shrink-0 mt-0.5 md:mt-1" />
              <div className="flex-1 min-w-0">
                <h3 className="text-base md:text-lg font-semibold text-foreground mb-1.5 md:mb-2 flex items-center gap-2 flex-wrap">
                  <span>Pending Join Requests</span>
                  <Badge variant="outline" className="bg-orange-100 dark:bg-orange-900 text-xs">
                    {teamRoom.pendingRequests.length}
                  </Badge>
                </h3>
                <p className="text-xs md:text-sm text-muted-foreground mb-4">
                  Review and accept or reject join requests from team members.
                </p>

                <div className="space-y-3">
                  {teamRoom.pendingRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-semibold text-primary">
                            {(request.user.fullName || request.user.email).charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-foreground truncate">
                            {request.user.fullName || request.user.email}
                          </p>
                          <p className="text-xs md:text-sm text-muted-foreground truncate">
                            {request.user.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:flex-shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRejectRequest(request.id)}
                          disabled={processingRequest === request.id}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950 flex-1 sm:flex-initial"
                        >
                          {processingRequest === request.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <X className="w-4 h-4 sm:mr-1" />
                              <span className="hidden sm:inline">Reject</span>
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleAcceptRequest(request.id)}
                          disabled={processingRequest === request.id}
                          className="flex-1 sm:flex-initial"
                        >
                          {processingRequest === request.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4 sm:mr-1" />
                              <span className="hidden sm:inline">Accept</span>
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Team Members List (Requirement 5.1) */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Team Members ({teamRoom.memberCount})
          </h2>

          <div className="space-y-3">
            {teamRoom.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary">
                      {(member.user.fullName || member.user.email).charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {member.user.fullName || member.user.email}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {member.user.email}
                    </p>
                  </div>
                </div>
                {member.user.id === teamRoom.leaderId && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Crown className="w-3 h-3" />
                    Leader
                  </Badge>
                )}
              </div>
            ))}
          </div>

          {/* Minimum members notice */}
          {teamRoom.status === "pending" && teamRoom.memberCount < teamRoom.event.minTeamMembers && (
            <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Need at least {teamRoom.event.minTeamMembers} members to finalize registration.
                Currently: {teamRoom.memberCount}
              </p>
            </div>
          )}
        </Card>

        {/* Finalization Status Message */}
        {finalizeStatus && (
          <Card
            className={`p-4 ${finalizeStatus.success
              ? "border-green-200 bg-green-50 dark:bg-green-950"
              : "border-red-200 bg-red-50 dark:bg-red-950"
              }`}
          >
            <div className="flex items-center gap-3">
              {finalizeStatus.success ? (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              )}
              <p
                className={`text-sm font-medium ${finalizeStatus.success
                  ? "text-green-800 dark:text-green-200"
                  : "text-red-800 dark:text-red-200"
                  }`}
              >
                {finalizeStatus.message}
              </p>
            </div>
          </Card>
        )}

        {/* Finalize Registration Section (Requirements: 5.2, 5.3, 5.6) */}
        {teamRoom.status === "pending" && isLeader && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Finalize Registration
            </h2>

            {canFinalize ? (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Your team meets the minimum requirement of {teamRoom.event.minTeamMembers} members.
                  Click below to finalize registration for all team members.
                </p>
                <Button
                  onClick={handleFinalizeClick}
                  disabled={isFinalizing}
                  className="w-full"
                  size="lg"
                >
                  {isFinalizing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Finalizing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Finalize Team Registration
                    </>
                  )}
                </Button>

                {/* Finalization Confirmation Dialog */}
                <AlertDialog open={showFinalizeDialog} onOpenChange={setShowFinalizeDialog}>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Finalize Team Registration?</AlertDialogTitle>
                      <AlertDialogDescription className="space-y-2">
                        <p className="font-semibold text-foreground">
                          Once finalized, the team cannot be changed.
                        </p>
                        <p>
                          You are about to finalize registration for <strong>{teamRoom.event.name}</strong>.
                        </p>
                        <p>
                          Current team members: <strong>{teamRoom.memberCount}</strong> / {teamRoom.event.maxTeamMembers}
                        </p>
                        <p className="text-red-600 dark:text-red-400">
                          ⚠️ After finalization, you cannot add or remove team members.
                        </p>
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleFinalize}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Yes, Finalize Team
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ) : (
              <div className="text-center py-4">
                <AlertCircle className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  You need at least {teamRoom.event.minTeamMembers} members to finalize.
                  Invite {teamRoom.event.minTeamMembers - teamRoom.memberCount} more member(s).
                </p>
              </div>
            )}
          </Card>
        )}

        {/* Completed Status */}
        {teamRoom.status === "completed" && (
          <Card className="p-6 border-green-200 bg-green-50 dark:bg-green-950">
            <div className="flex items-center gap-4">
              <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">
                  Registration Complete!
                </h3>
                <p className="text-sm text-green-700 dark:text-green-300">
                  All team members have been registered for {teamRoom.event.name}.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}

// Export wrapper that unwraps params Promise
export default function TeamRoomPage(props: PageProps) {
  const { roomCode } = React.use(props.params)
  return <TeamRoomPageContent roomCode={roomCode} />
}
