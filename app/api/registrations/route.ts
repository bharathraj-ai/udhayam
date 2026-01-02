import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { authenticateRequest } from "@/lib/auth-middleware"
import { extractTokenFromHeader, verifyAccessToken } from "@/lib/jwt"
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

  // Also try userId from query params or body (for Google OAuth users)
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

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const eventId = searchParams.get("eventId")
    const userId = searchParams.get("userId")

    // Optional authentication - user info can be used for filtering in future
    const authHeader = request.headers.get("authorization")
    const token = extractTokenFromHeader(authHeader)

    if (token) {
      try {
        // Verify token is valid but don't require it for GET
        verifyAccessToken(token)
      } catch (error) {
        // Token invalid, continue without auth
      }
    }

    const where: any = {
      status: "active",
    }

    if (eventId) {
      where.eventId = parseInt(eventId)
    }

    if (userId) {
      where.userId = parseInt(userId)
    }

    const registrations = await prisma.registration.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            department: true,
          },
        },
        event: {
          select: {
            id: true,
            name: true,
            category: true,
            date: true,
            time: true,
            participationType: true,
            minTeamMembers: true,
            maxTeamMembers: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // For team events, also check for pending team memberships (teams not yet finalized)
    let teamMemberships: Array<{
      eventId: number
      teamRoom: any
    }> = []
    
    if (userId) {
      const userIdNum = parseInt(userId)
      if (!isNaN(userIdNum)) {
        // Find all team rooms where user is a member (pending or completed)
        const teamRooms = await prisma.teamRoom.findMany({
          where: {
            members: {
              some: {
                userId: userIdNum,
              },
            },
            status: {
              in: ["pending", "completed"],
            },
          },
          include: {
            event: {
              select: {
                id: true,
                name: true,
                category: true,
                date: true,
                time: true,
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
              orderBy: {
                joinedAt: "asc",
              },
            },
          },
        })

        // Filter to only team events and create "virtual registrations" for pending teams
        teamMemberships = teamRooms
          .filter((tr) => tr.event.participationType === "Team")
          .map((tr) => ({
            eventId: tr.event.id,
            teamRoom: {
              roomCode: tr.roomCode,
              leader: tr.leader,
              members: tr.members.map((m) => m.user),
              memberCount: tr.members.length,
              status: tr.status,
            },
          }))
      }
    }

    // For team events, find the team room for each registration
    const registrationsWithTeamInfo = await Promise.all(
      registrations.map(async (reg) => {
        if (reg.event.participationType === "Team") {
          // Find the team room where this user is a member for this event
          const teamRoom = await prisma.teamRoom.findFirst({
            where: {
              eventId: reg.eventId,
              members: {
                some: {
                  userId: reg.userId,
                },
              },
              status: {
                in: ["pending", "completed"], // Show both pending and completed teams
              },
            },
            include: {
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
                orderBy: {
                  joinedAt: "asc",
                },
              },
            },
          })

          return {
            ...reg,
            teamRoom: teamRoom
              ? {
                  roomCode: teamRoom.roomCode,
                  leader: teamRoom.leader,
                  members: teamRoom.members.map((m) => m.user),
                  memberCount: teamRoom.members.length,
                  status: teamRoom.status,
                }
              : null,
          }
        }
        return {
          ...reg,
          teamRoom: null,
        }
      })
    )

    // Add pending team memberships that don't have registrations yet
    const registeredEventIds = new Set(registrationsWithTeamInfo.map((r) => r.eventId))
    const pendingTeamRegistrations = teamMemberships
      .filter((tm) => !registeredEventIds.has(tm.eventId))
      .map(async (tm) => {
        const event = await prisma.event.findUnique({
          where: { id: tm.eventId },
          select: {
            id: true,
            name: true,
            category: true,
            date: true,
            time: true,
            participationType: true,
            minTeamMembers: true,
            maxTeamMembers: true,
          },
        })

        if (!event) return null

        const user = userId
          ? await prisma.user.findUnique({
              where: { id: parseInt(userId) },
              select: {
                id: true,
                fullName: true,
                email: true,
                department: true,
              },
            })
          : null

        if (!user) return null

        return {
          id: 0, // Virtual registration ID
          userId: user.id,
          eventId: event.id,
          status: "active" as const,
          createdAt: new Date(),
          updatedAt: new Date(),
          user,
          event,
          teamRoom: tm.teamRoom,
        }
      })

    const pendingRegistrations = (await Promise.all(pendingTeamRegistrations)).filter(
      (r) => r !== null
    )

    // Combine actual registrations with pending team memberships
    const allRegistrations = [...registrationsWithTeamInfo, ...pendingRegistrations]

    return NextResponse.json({
      success: true,
      data: allRegistrations,
      count: allRegistrations.length,
    })
  } catch (error: any) {
    console.error("Error fetching registrations:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

/**
 * Registers a user for a solo event with capacity check and participant count increment
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 */
async function registerSoloEvent(
  userId: number,
  eventId: number,
  event: {
    id: number
    name: string
    category: string
    day: number | null
    capacity: number
    participants: number
    participationType: string
  }
): Promise<{ success: boolean; data?: any; error?: string; status?: number }> {
  // Check event capacity (Requirement 2.6)
  if (event.participants >= event.capacity) {
    return {
      success: false,
      error: "Event capacity reached. Registration is closed.",
      status: 409,
    }
  }

  // Check if user is already registered
  const existingRegistration = await prisma.registration.findUnique({
    where: {
      userId_eventId: {
        userId: userId,
        eventId: eventId,
      },
    },
  })

  if (existingRegistration) {
    if (existingRegistration.status === "active") {
      return {
        success: false,
        error: "Already registered for this event",
        status: 409,
      }
    }
    // If cancelled, reactivate and increment participant count
    const [updated] = await prisma.$transaction([
      prisma.registration.update({
        where: { id: existingRegistration.id },
        data: { status: "active" },
        include: {
          event: {
            select: {
              id: true,
              name: true,
              category: true,
              date: true,
              time: true,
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
      }),
      prisma.event.update({
        where: { id: eventId },
        data: { participants: { increment: 1 } },
      }),
    ])
    return {
      success: true,
      data: updated,
    }
  }

  // Create new registration and increment participant count atomically (Requirements 2.3, 2.4)
  const [registration] = await prisma.$transaction([
    prisma.registration.create({
      data: {
        userId: userId,
        eventId: eventId,
        status: "active",
      },
      include: {
        event: {
          select: {
            id: true,
            name: true,
            category: true,
            date: true,
            time: true,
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
    }),
    prisma.event.update({
      where: { id: eventId },
      data: { participants: { increment: 1 } },
    }),
  ])

  return {
    success: true,
    data: registration,
  }
}

// POST create new registration
// Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
export async function POST(request: NextRequest) {
  try {
    // Authentication required (Requirement 2.1) - supports both JWT and Google OAuth
    const authenticatedUser = await resolveUser(request)
    
    if (!authenticatedUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { eventId, userId } = body as { eventId?: number; userId?: number }

    if (!eventId) {
      return NextResponse.json(
        { success: false, error: "eventId is required" },
        { status: 400 }
      )
    }

    const effectiveUserId = userId || authenticatedUser.id

    // Users can only register themselves unless they're admin
    if (effectiveUserId !== authenticatedUser.id) {
      if (!authenticatedUser.role.includes("admin")) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
      }
    }

    // Check if event exists and get full details for capacity check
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
      },
    })

    if (!event || event.isDeleted) {
      return NextResponse.json(
        { success: false, error: "Event not found" },
        { status: 404 }
      )
    }

    // Team events should use the team registration flow
    if (event.participationType === "Team") {
      return NextResponse.json(
        {
          success: false,
          error: "Team events require team registration. Please create or join a team.",
          isTeamEvent: true,
        },
        { status: 400 }
      )
    }

    // Validate pass for Technical and Cultural events (Requirement 2.2, 2.5)
    if (event.category === "Technical" || event.category === "Cultural") {
      const passValidation = await validatePassForEvent(effectiveUserId, eventId)
      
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

    // Register for solo event with capacity check and participant count increment
    const result = await registerSoloEvent(effectiveUserId, eventId, event)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: result.data,
        message: "Registration successful",
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error creating registration:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

