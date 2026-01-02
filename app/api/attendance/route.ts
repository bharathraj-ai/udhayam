import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { extractTokenFromHeader, verifyAccessToken } from "@/lib/jwt"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get("userId")
    const eventId = searchParams.get("eventId")

    // Optional authentication
    const authHeader = request.headers.get("authorization")
    const token = extractTokenFromHeader(authHeader)
    let user = null

    if (token) {
      try {
        const payload = verifyAccessToken(token)
        user = await prisma.user.findUnique({
          where: { id: payload.userId },
          select: { id: true, role: true },
        })
      } catch (error) {
        // Token invalid, continue without auth
      }
    }

    const where: any = {}

    if (userId) {
      where.userId = parseInt(userId)
    }

    if (eventId) {
      where.eventId = parseInt(eventId)
    }

    // If user is authenticated, ensure they can only see their own attendance
    if (user && userId && parseInt(userId) !== user.id && !user.role.includes("admin") && user.role !== "coordinator") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }

    const attendance = await prisma.attendance.findMany({
      where,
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
      },
      orderBy: {
        attendedAt: "desc",
      },
    })

    return NextResponse.json({
      success: true,
      data: attendance,
      count: attendance.length,
    })
  } catch (error: any) {
    console.error("Error fetching attendance:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}






