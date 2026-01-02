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
 * POST /api/team-rooms/finalize
 * Finalize team registration - creates registration records for all members
 * Requirements: 5.2, 5.3, 5.4, 5.5, 5.6
 */
export async function POST(request: NextRequest) {
  try {
    // Verify user authentication - supports both JWT and Google OAuth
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

    // Find the team room with all members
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

    if (!teamRoom) {
      return NextResponse.json(
        { success: false, error: "Team room not found" },
        { status: 404 }
      )
    }

    // Verify user is the team leader
    if (teamRoom.leaderId !== authenticatedUser.id) {
      return NextResponse.json(
        { success: false, error: "Only the team leader can finalize registration" },
        { status: 403 }
      )
    }

    // Check if room is still pending
    if (teamRoom.status !== "pending") {
      return NextResponse.json(
        {
          success: false,
          error: teamRoom.status === "completed"
            ? "This team has already finalized registration"
            : "This team room is no longer active",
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

    // Requirement 5.2, 5.6: Check minimum team members
    const memberCount = teamRoom.members.length
    const minMembers = teamRoom.event.minTeamMembers || 2 // Default minimum if not set

    if (memberCount < minMembers) {
      return NextResponse.json(
        {
          success: false,
          error: `Team needs at least ${minMembers} members to finalize. Current: ${memberCount}`,
          currentMembers: memberCount,
          minRequired: minMembers,
        },
        { status: 400 }
      )
    }

    // Check event capacity can accommodate the team
    const availableCapacity = teamRoom.event.capacity - teamRoom.event.participants
    if (memberCount > availableCapacity) {
      return NextResponse.json(
        {
          success: false,
          error: `Event capacity cannot accommodate the team. Available spots: ${availableCapacity}`,
          availableCapacity,
          teamSize: memberCount,
        },
        { status: 409 }
      )
    }


    // Requirements 5.3, 5.4, 5.5: Create registrations, increment count, mark completed
    // Use transaction to ensure atomicity
    const result = await prisma.$transaction(async (tx) => {
      // Get all member user IDs
      const memberUserIds = teamRoom.members.map((m) => m.user.id)

      // Check for any existing active registrations for these users
      const existingRegistrations = await tx.registration.findMany({
        where: {
          eventId: teamRoom.event.id,
          userId: { in: memberUserIds },
          status: "active",
        },
      })

      if (existingRegistrations.length > 0) {
        throw new Error("One or more team members are already registered for this event")
      }

      // Requirement 5.3: Create registration records for all members
      const registrations = await Promise.all(
        memberUserIds.map((userId) =>
          tx.registration.upsert({
            where: {
              userId_eventId: {
                userId,
                eventId: teamRoom.event.id,
              },
            },
            create: {
              userId,
              eventId: teamRoom.event.id,
              status: "active",
            },
            update: {
              status: "active",
            },
          })
        )
      )

      // Requirement 5.4: Increment event participant count by team size
      await tx.event.update({
        where: { id: teamRoom.event.id },
        data: { participants: { increment: memberCount } },
      })

      // Requirement 5.5: Mark room as completed
      const updatedRoom = await tx.teamRoom.update({
        where: { id: teamRoom.id },
        data: { status: "completed" },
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
            orderBy: { joinedAt: "asc" },
          },
        },
      })

      return {
        teamRoom: updatedRoom,
        registrations,
      }
    })

    return NextResponse.json(
      {
        success: true,
        data: {
          ...result.teamRoom,
          memberCount: result.teamRoom.members.length,
          registrationsCreated: result.registrations.length,
        },
        message: "Team registration finalized successfully",
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error finalizing team registration:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
