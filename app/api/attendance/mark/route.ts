import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { extractTokenFromHeader, verifyAccessToken } from "@/lib/jwt"

export async function POST(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization"))
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    const payload = verifyAccessToken(token)

    const body = await request.json()
    const { bandId, eventId, volunteerId } = body as { bandId?: string; eventId?: number; volunteerId?: number }

    if (!bandId || !eventId) {
      return NextResponse.json({ error: "bandId and eventId are required" }, { status: 400 })
    }

    const effectiveVolunteerId = volunteerId || payload.userId
    if (effectiveVolunteerId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Check if user is coordinator or has assignment
    const volunteerUser = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { role: true },
    })

    if (!volunteerUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (volunteerUser.role !== "coordinator") {
      // For non-coordinators, check volunteer assignment
      const assignment = await prisma.volunteerAssignment.findFirst({
        where: { volunteerId: payload.userId, eventId },
      })

      if (!assignment) {
        return NextResponse.json({ error: "Volunteer not assigned to this event" }, { status: 403 })
      }
    }
    // Coordinators can mark attendance for any event

    const band = await prisma.bandQR.findUnique({
      where: { qrId: bandId },
      select: { qrId: true, userId: true },
    })

    if (!band || !band.userId) {
      return NextResponse.json({ result: "unassigned_band" })
    }

    const registration = await prisma.registration.findFirst({
      where: { userId: band.userId, eventId, status: "active" },
    })

    if (!registration) {
      return NextResponse.json({
        result: "not_registered",
        message: "Student is not registered for your event.",
      })
    }

    const existingAttendance = await prisma.attendance.findFirst({
      where: { eventId, bandQrId: band.qrId },
      orderBy: { attendedAt: "desc" },
    })

    if (existingAttendance) {
      return NextResponse.json({
        result: "duplicate",
        eventId,
        attendanceTime: existingAttendance.attendedAt.toISOString(),
      })
    }

    const attendance = await prisma.attendance.create({
      data: {
        userId: band.userId,
        eventId,
        registrationId: registration.id,
        bandQrId: band.qrId,
        volunteerId: payload.userId,
      },
    })

    return NextResponse.json({
      result: "marked",
      attendedAt: attendance.attendedAt,
    })
  } catch (error: any) {
    console.error("Error in /api/attendance/mark:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}


