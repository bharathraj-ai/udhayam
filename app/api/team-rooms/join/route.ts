import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { authenticateRequest } from "@/lib/auth-middleware"
import { validatePassForEvent } from "@/lib/pass-validation"

async function resolveUser(request: NextRequest) {
  // Try JWT token first
  const user = await authenticateRequest(request)
  if (user) return user

  // Fallback for Google-authenticated clients that don't have a JWT
  const googleId = request.nextUrl.searchParams.get("googleId") || request.headers.get("x-google-id")
  if (googleId) {
    const existing = await prisma.user.findUnique({
      where: { googleId },
      select: { id: true, email: true, role: true, isOnboarded: true },
    })
    if (existing) {
      return existing
    }
  }

  // Also try userId from query params (for Google OAuth users)
  const userIdParam = request.nextUrl.searchParams.get("userId")
  if (userIdParam) {
    const userId = parseInt(userIdParam)
    if (!isNaN(userId)) {
      const existing = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, role: true, isOnboarded: true },
      })
      if (existing) {
        return existing
      }
    }
  }

  return null
}

/**
 * POST /api/team-rooms/join
 * Join a team room via room code
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7
 */
export async function POST(request: NextRequest) {
  try {
    // Requirement 4.1: Verify user authentication - supports both JWT and Google OAuth
    const authenticatedUser = await resolveUser(request)
    
    if (!authenticatedUser) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { roomCode } = body as { roomCode?: string }

    if (!roomCode) {
      return NextResponse.json(
        { success: false, error: "roomCode is required" },
        { status: 400 }
      )
    }

    // Requirement 4.3: Verify room exists and is accepting members
    const teamRoom = await prisma.teamRoom.findUnique({
      where: { roomCode },
      include: {
        event: {
          select: {
            id: true,
            name: true,
            category: true,
            day: true,
            isDeleted: true,
            capacity: true,
            participants: true,
            participationType: true,
            minTeamMembers: true,
            maxTeamMembers: true,
          },
        },
        members: {
          select: { userId: true },
        },
      },
    })

    if (!teamRoom) {
      return NextResponse.json(
        { success: false, error: "Team room not found" },
        { status: 404 }
      )
    }

    // Check if room is still accepting members (pending status)
    if (teamRoom.status !== "pending") {
      return NextResponse.json(
        { 
          success: false, 
          error: teamRoom.status === "completed" 
            ? "This team has already finalized registration" 
            : "This team room is no longer accepting members"
        },
        { status: 400 }
      )
    }

    // Check if event is valid
    if (teamRoom.event.isDeleted) {
      return NextResponse.json(
        { success: false, error: "Event not found" },
        { status: 404 }
      )
    }

    // Requirement 4.2: Validate pass for Technical and Cultural events
    if (teamRoom.event.category === "Technical" || teamRoom.event.category === "Cultural") {
      const passValidation = await validatePassForEvent(authenticatedUser.id, teamRoom.event.id)

      if (!passValidation.valid) {
        return NextResponse.json(
          {
            success: false,
            error: passValidation.reason || "Pass validation failed",
            requiresPass: true,
            category: teamRoom.event.category,
            day: teamRoom.event.day,
          },
          { status: 403 }
        )
      }
    }

    // Requirement 4.6: Check if team has reached maxTeamMembers
    const currentMemberCount = teamRoom.members.length
    const maxMembers = teamRoom.event.maxTeamMembers || 10 // Default max if not set

    if (currentMemberCount >= maxMembers) {
      return NextResponse.json(
        { success: false, error: "Team is full. Maximum members reached." },
        { status: 409 }
      )
    }

    // Check if user is already a member of this team
    const isAlreadyMember = teamRoom.members.some(m => m.userId === authenticatedUser.id)
    if (isAlreadyMember) {
      return NextResponse.json(
        { success: false, error: "You are already a member of this team" },
        { status: 409 }
      )
    }

    // Requirement 4.7: Check if user is already registered for this event
    const existingRegistration = await prisma.registration.findUnique({
      where: {
        userId_eventId: {
          userId: authenticatedUser.id,
          eventId: teamRoom.event.id,
        },
      },
    })

    if (existingRegistration && existingRegistration.status === "active") {
      return NextResponse.json(
        { success: false, error: "You are already registered for this event" },
        { status: 409 }
      )
    }

    // Check if user is already a member of another team for this event
    const existingMembership = await prisma.teamRoomMember.findFirst({
      where: {
        userId: authenticatedUser.id,
        room: {
          eventId: teamRoom.event.id,
          status: "pending",
          id: { not: teamRoom.id }, // Exclude current room
        },
      },
    })

    if (existingMembership) {
      return NextResponse.json(
        { success: false, error: "You are already a member of another team for this event" },
        { status: 409 }
      )
    }

    // Check if user already has a pending join request for this team
    const existingRequest = await prisma.teamRoomJoinRequest.findUnique({
      where: {
        roomId_userId: {
          roomId: teamRoom.id,
          userId: authenticatedUser.id,
        },
      },
    })

    if (existingRequest) {
      if (existingRequest.status === "pending") {
        return NextResponse.json(
          { success: false, error: "You already have a pending request to join this team" },
          { status: 409 }
        )
      }
      // If request was rejected, update it to pending
      if (existingRequest.status === "rejected") {
        await prisma.teamRoomJoinRequest.update({
          where: { id: existingRequest.id },
          data: {
            status: "pending",
            requestedAt: new Date(),
            respondedAt: null,
          },
        })
        return NextResponse.json(
          {
            success: true,
            message: "Join request sent! Waiting for team leader approval.",
          },
          { status: 200 }
        )
      }
    }

    // Create join request instead of directly joining
    await prisma.teamRoomJoinRequest.create({
      data: {
        roomId: teamRoom.id,
        userId: authenticatedUser.id,
        status: "pending",
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: "Join request sent! Waiting for team leader approval.",
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error joining team room:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
