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
    const { bandId, volunteerId } = body as { bandId?: string; volunteerId?: number }

    if (!bandId) {
      return NextResponse.json({ error: "bandId is required" }, { status: 400 })
    }

    const effectiveVolunteerId = volunteerId || payload.userId
    if (effectiveVolunteerId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Get volunteer/coordinator user role
    const volunteerUser = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { role: true },
    })

    if (!volunteerUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    let allowedEventIds: number[] = []

    if (volunteerUser.role === "coordinator") {
      // Coordinators can access all events (or you can filter by their assigned events)
      const events = await prisma.event.findMany({
        where: { isDeleted: false },
        select: { id: true },
      })
      allowedEventIds = events.map((e) => e.id)
    } else {
      // For volunteers, get their assignments
      const assignments = await prisma.volunteerAssignment.findMany({
        where: { volunteerId: payload.userId },
        select: { eventId: true },
      })
      allowedEventIds = assignments.map((a) => a.eventId)

      if (allowedEventIds.length === 0) {
        return NextResponse.json({ error: "No assigned events" }, { status: 403 })
      }
    }

    const band = await prisma.bandQR.findUnique({
      where: { qrId: bandId },
      select: { qrId: true, userId: true },
    })

    if (!band || !band.userId) {
      return NextResponse.json({ result: "unassigned_band" })
    }

    const bandUser = await prisma.user.findUnique({
      where: { id: band.userId },
      select: { id: true, fullName: true },
    })

    if (!bandUser) {
      return NextResponse.json({ result: "unassigned_band" })
    }

    const registration = await prisma.registration.findFirst({
      where: {
        userId: bandUser.id,
        eventId: { in: allowedEventIds },
        status: "active",
      },
      include: { event: { select: { id: true, name: true } } },
    })

    if (!registration || !registration.event) {
      return NextResponse.json({
        result: "not_registered",
        message: "Student is not registered for your event.",
      })
    }

    const existingAttendance = await prisma.attendance.findFirst({
      where: {
        eventId: registration.event.id,
        bandQrId: band.qrId,
      },
      orderBy: { attendedAt: "desc" },
    })

    if (existingAttendance) {
      return NextResponse.json({
        result: "duplicate",
        eventId: registration.event.id,
        attendanceTime: existingAttendance.attendedAt.toISOString(),
      })
    }

    return NextResponse.json({
      result: "eligible",
      eventId: registration.event.id,
      eventName: registration.event.name,
      userName: bandUser.fullName || null,
    })
  } catch (error: any) {
    console.error("Error in /api/attendance/check-band:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}


