import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { authenticateRequest } from "@/lib/auth-middleware"
import { validatePassForEvent } from "@/lib/pass-validation"
import { generateUniqueRoomCode, generateInviteLink } from "@/lib/team-room"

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
 * GET /api/team-rooms
 * Get team room details by room code or user's team rooms
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const roomCode = searchParams.get("roomCode")
    const eventId = searchParams.get("eventId")

    // Authentication - supports both JWT and Google OAuth
    // For roomCode queries (join page), allow unauthenticated access to view team details
    // Authentication will be required when actually joining
    const authenticatedUser = await resolveUser(request)

    // Get specific room by code
    if (roomCode) {
      // Build include object conditionally
      const includeObj: any = {
        event: {
          select: {
            id: true,
            name: true,
            category: true,
            date: true,
            time: true,
            minTeamMembers: true,
            maxTeamMembers: true,
            participationType: true,
          },
        },
        leader: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
          orderBy: { joinedAt: "asc" },
        },
      }

      // Only include joinRequests if user is authenticated
      if (authenticatedUser) {
        includeObj.joinRequests = {
          where: {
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
        }
      }

      const teamRoom = await prisma.teamRoom.findUnique({
        where: { roomCode },
        include: includeObj,
      })

      if (!teamRoom) {
        return NextResponse.json(
          { success: false, error: "Team room not found" },
          { status: 404 }
        )
      }

      // If user is authenticated, include additional data
      let pendingRequests = undefined
      let userRequestStatus = null
      let isLeader = false

      if (authenticatedUser) {
        isLeader = teamRoom.leaderId === authenticatedUser.id

        // Get user's own pending request if not leader
        if (!isLeader) {
          const userRequest = await prisma.teamRoomJoinRequest.findUnique({
            where: {
              roomId_userId: {
                roomId: teamRoom.id,
                userId: authenticatedUser.id,
              },
            },
          })
          userRequestStatus = userRequest ? userRequest.status : null
        } else {
          // Include pending requests only for leader
          pendingRequests = teamRoom.joinRequests
        }
      }

      return NextResponse.json({
        success: true,
        data: {
          ...teamRoom,
          memberCount: teamRoom.members.length,
          inviteLink: generateInviteLink(teamRoom.roomCode),
          // Include pending requests only for leader
          pendingRequests,
          // Include user's own request status if authenticated and not leader
          userRequestStatus,
        },
      })
    }

    // Get user's team rooms (as leader or member) - requires authentication
    if (!authenticatedUser) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const where: any = {
      OR: [
        { leaderId: authenticatedUser.id },
        { members: { some: { userId: authenticatedUser.id } } },
      ],
    }

    if (eventId) {
      where.eventId = parseInt(eventId)
    }

    const teamRooms = await prisma.teamRoom.findMany({
      where,
      include: {
        event: {
          select: {
            id: true,
            name: true,
            category: true,
            date: true,
            time: true,
            minTeamMembers: true,
            maxTeamMembers: true,
          },
        },
        leader: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        members: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({
      success: true,
      data: teamRooms.map((room) => ({
        ...room,
        memberCount: room.members.length,
        inviteLink: generateInviteLink(room.roomCode),
      })),
    })
  } catch (error: any) {
    console.error("Error fetching team rooms:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/team-rooms
 * Create a new team room for a team event
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6
 */
export async function POST(request: NextRequest) {
  try {
    // Requirement 3.1: Verify user authentication - supports both JWT and Google OAuth
    const authenticatedUser = await resolveUser(request)
    
    if (!authenticatedUser) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { eventId } = body as { eventId?: number }

    if (!eventId) {
      return NextResponse.json(
        { success: false, error: "eventId is required" },
        { status: 400 }
      )
    }

    // Check if event exists and is a team event
    const event = await prisma.event.findUnique({
      where: { id: eventId },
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
    })

    if (!event || event.isDeleted) {
      return NextResponse.json(
        { success: false, error: "Event not found" },
        { status: 404 }
      )
    }

    if (event.participationType !== "Team") {
      return NextResponse.json(
        { success: false, error: "This event does not support team registration" },
        { status: 400 }
      )
    }

    // Requirement 3.2: Validate pass for Technical and Cultural events
    if (event.category === "Technical" || event.category === "Cultural") {
      const passValidation = await validatePassForEvent(authenticatedUser.id, eventId)

      if (!passValidation.valid) {
        return NextResponse.json(
          {
            success: false,
            error: passValidation.reason || "Pass validation failed",
            requiresPass: true,
            category: event.category,
            day: event.day,
          },
          { status: 403 }
        )
      }
    }

    // Check if user already has a pending team room for this event
    const existingRoom = await prisma.teamRoom.findFirst({
      where: {
        eventId,
        leaderId: authenticatedUser.id,
        status: "pending",
      },
    })

    if (existingRoom) {
      return NextResponse.json(
        {
          success: false,
          error: "You already have a pending team for this event",
          existingRoomCode: existingRoom.roomCode,
          inviteLink: generateInviteLink(existingRoom.roomCode),
        },
        { status: 409 }
      )
    }

    // Check if user is already registered for this event (solo or team)
    const existingRegistration = await prisma.registration.findUnique({
      where: {
        userId_eventId: {
          userId: authenticatedUser.id,
          eventId,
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
          eventId,
          status: "pending",
        },
      },
    })

    if (existingMembership) {
      return NextResponse.json(
        { success: false, error: "You are already a member of another team for this event" },
        { status: 409 }
      )
    }

    // Requirement 3.4: Generate unique room code
    const roomCode = await generateUniqueRoomCode()

    // Requirement 3.3, 3.6: Create team room with user as leader and add as first member
    const teamRoom = await prisma.$transaction(async (tx) => {
      // Create the team room
      const room = await tx.teamRoom.create({
        data: {
          roomCode,
          eventId,
          leaderId: authenticatedUser.id,
          status: "pending",
        },
      })

      // Add leader as first member (Requirement 3.6: set team member count to one)
      await tx.teamRoomMember.create({
        data: {
          roomId: room.id,
          userId: authenticatedUser.id,
        },
      })

      // Return room with relations
      return tx.teamRoom.findUnique({
        where: { id: room.id },
        include: {
          event: {
            select: {
              id: true,
              name: true,
              category: true,
              date: true,
              time: true,
              minTeamMembers: true,
              maxTeamMembers: true,
            },
          },
          leader: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                },
              },
            },
          },
        },
      })
    })

    // Requirement 3.5: Return room code and invite link
    const inviteLink = generateInviteLink(roomCode)

    return NextResponse.json(
      {
        success: true,
        data: {
          ...teamRoom,
          memberCount: teamRoom?.members.length || 1,
          inviteLink,
        },
        message: "Team room created successfully",
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error creating team room:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
