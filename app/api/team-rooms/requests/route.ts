import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { authenticateRequest } from "@/lib/auth-middleware"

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
 * GET /api/team-rooms/requests
 * Get all pending join requests for a team room (leader only)
 */
export async function GET(request: NextRequest) {
  try {
    const authenticatedUser = await resolveUser(request)
    
    if (!authenticatedUser) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const roomCode = searchParams.get("roomCode")

    if (!roomCode) {
      return NextResponse.json(
        { success: false, error: "roomCode is required" },
        { status: 400 }
      )
    }

    // Find the team room
    const teamRoom = await prisma.teamRoom.findUnique({
      where: { roomCode },
      select: {
        id: true,
        leaderId: true,
        status: true,
        event: {
          select: {
            maxTeamMembers: true,
          },
        },
        members: {
          select: {
            userId: true,
          },
        },
      },
    })

    if (!teamRoom) {
      return NextResponse.json(
        { success: false, error: "Team room not found" },
        { status: 404 }
      )
    }

    // Verify user is the team leader
    if (teamRoom.leaderId !== authenticatedUser.id) {
      return NextResponse.json(
        { success: false, error: "Only the team leader can view join requests" },
        { status: 403 }
      )
    }

    // Get all pending requests
    const requests = await prisma.teamRoomJoinRequest.findMany({
      where: {
        roomId: teamRoom.id,
        status: "pending",
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        requestedAt: "asc",
      },
    })

    return NextResponse.json({
      success: true,
      data: requests,
    })
  } catch (error: any) {
    console.error("Error fetching join requests:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/team-rooms/requests
 * Accept or reject a join request (leader only)
 */
export async function POST(request: NextRequest) {
  try {
    const authenticatedUser = await resolveUser(request)
    
    if (!authenticatedUser) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { requestId, action, roomCode } = body as { 
      requestId?: number
      action?: "accept" | "reject"
      roomCode?: string
    }

    if (!requestId || !action || !roomCode) {
      return NextResponse.json(
        { success: false, error: "requestId, action, and roomCode are required" },
        { status: 400 }
      )
    }

    if (action !== "accept" && action !== "reject") {
      return NextResponse.json(
        { success: false, error: "action must be 'accept' or 'reject'" },
        { status: 400 }
      )
    }

    // Find the join request
    const joinRequest = await prisma.teamRoomJoinRequest.findUnique({
      where: { id: requestId },
      include: {
        room: {
          include: {
            event: {
              select: {
                id: true,
                maxTeamMembers: true,
              },
            },
            members: {
              select: {
                userId: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    })

    if (!joinRequest) {
      return NextResponse.json(
        { success: false, error: "Join request not found" },
        { status: 404 }
      )
    }

    // Verify room code matches
    if (joinRequest.room.roomCode !== roomCode) {
      return NextResponse.json(
        { success: false, error: "Room code mismatch" },
        { status: 400 }
      )
    }

    // Verify user is the team leader
    if (joinRequest.room.leaderId !== authenticatedUser.id) {
      return NextResponse.json(
        { success: false, error: "Only the team leader can accept/reject requests" },
        { status: 403 }
      )
    }

    // Verify request is still pending
    if (joinRequest.status !== "pending") {
      return NextResponse.json(
        { success: false, error: "This request has already been processed" },
        { status: 400 }
      )
    }

    // Verify room is still pending
    if (joinRequest.room.status !== "pending") {
      return NextResponse.json(
        { success: false, error: "This team is no longer accepting members" },
        { status: 400 }
      )
    }

    if (action === "accept") {
      // Check team capacity
      const currentMemberCount = joinRequest.room.members.length
      const maxMembers = joinRequest.room.event.maxTeamMembers || 10

      if (currentMemberCount >= maxMembers) {
        return NextResponse.json(
          { success: false, error: "Team is full. Cannot accept more members." },
          { status: 409 }
        )
      }

      // Check if user is already a member
      const isAlreadyMember = joinRequest.room.members.some(
        m => m.userId === joinRequest.user.id
      )

      if (isAlreadyMember) {
        // Update request status and return
        await prisma.teamRoomJoinRequest.update({
          where: { id: requestId },
          data: {
            status: "accepted",
            respondedAt: new Date(),
          },
        })
        return NextResponse.json({
          success: true,
          message: "User is already a member",
        })
      }

      // Check if user is already registered for this event
      const existingRegistration = await prisma.registration.findUnique({
        where: {
          userId_eventId: {
            userId: joinRequest.user.id,
            eventId: joinRequest.room.event.id,
          },
        },
      })

      if (existingRegistration && existingRegistration.status === "active") {
        return NextResponse.json(
          { success: false, error: "User is already registered for this event" },
          { status: 409 }
        )
      }

      // Check if user is a member of another team for this event
      const existingMembership = await prisma.teamRoomMember.findFirst({
        where: {
          userId: joinRequest.user.id,
          room: {
            eventId: joinRequest.room.event.id,
            status: "pending",
            id: { not: joinRequest.room.id },
          },
        },
      })

      if (existingMembership) {
        return NextResponse.json(
          { success: false, error: "User is already a member of another team for this event" },
          { status: 409 }
        )
      }

      // Accept: Create team member and update request status
      await prisma.$transaction(async (tx) => {
        // Create team member
        await tx.teamRoomMember.create({
          data: {
            roomId: joinRequest.room.id,
            userId: joinRequest.user.id,
          },
        })

        // Update request status
        await tx.teamRoomJoinRequest.update({
          where: { id: requestId },
          data: {
            status: "accepted",
            respondedAt: new Date(),
          },
        })
      })

      return NextResponse.json({
        success: true,
        message: "Join request accepted",
      })
    } else {
      // Reject: Update request status
      await prisma.teamRoomJoinRequest.update({
        where: { id: requestId },
        data: {
          status: "rejected",
          respondedAt: new Date(),
        },
      })

      return NextResponse.json({
        success: true,
        message: "Join request rejected",
      })
    }
  } catch (error: any) {
    console.error("Error processing join request:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

