import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { extractTokenFromHeader, verifyAccessToken } from "@/lib/jwt"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized - No token provided" },
        { status: 401 }
      )
    }

    let payload
    try {
      payload = verifyAccessToken(token)
    } catch (tokenError: any) {
      console.error("Token verification error:", tokenError)
      return NextResponse.json(
        { error: "Unauthorized - Invalid or expired token" },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // For coordinators, get their assigned events
    // For other roles, get volunteer assignments
    let allowedEventIds: number[] = []
    
    if (user.role === "coordinator") {
      // Coordinators can access events they're assigned to
      // This would need to be implemented based on your coordinator assignment logic
      // For now, we'll get all events if they're a coordinator
      const events = await prisma.event.findMany({
        where: { isDeleted: false },
        select: { id: true },
      })
      allowedEventIds = events.map((e) => e.id)
    } else {
      // For volunteers, get their assignments
      const assignments = await prisma.volunteerAssignment.findMany({
        where: { volunteerId: user.id },
        select: { eventId: true },
      })
      allowedEventIds = assignments.map((a) => a.eventId)
    }

    return NextResponse.json({
      volunteerId: user.id,
      allowedEventIds,
      role: user.role,
    })
  } catch (error: any) {
    console.error("Error in /api/volunteer/me:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}


