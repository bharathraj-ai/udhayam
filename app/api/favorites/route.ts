import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { authenticateRequest } from "@/lib/auth-middleware"

async function resolveUser(request: NextRequest) {
  // Try auth token first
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

  return null
}

export async function GET(request: NextRequest) {
  const user = await resolveUser(request)
  if (!user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    select: {
      eventId: true,
      event: {
        select: {
          id: true,
          name: true,
          category: true,
          date: true,
          time: true,
          image: true,
          heroImage: true,
          fee: true,
          location: true,
        },
      },
    },
  })

  return NextResponse.json({
    success: true,
    data: {
      ids: favorites.map((f) => f.eventId),
      events: favorites.map((f) => f.event),
    },
  })
}

export async function POST(request: NextRequest) {
  const user = await resolveUser(request)
  if (!user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const eventId = body?.eventId
  if (!eventId || typeof eventId !== "number") {
    return NextResponse.json({ success: false, error: "Invalid eventId" }, { status: 400 })
  }

  try {
    await prisma.favorite.upsert({
      where: { userId_eventId: { userId: user.id, eventId } },
      update: {},
      create: { userId: user.id, eventId },
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to save favorite" }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(request: NextRequest) {
  const user = await resolveUser(request)
  if (!user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const eventIdParam = request.nextUrl.searchParams.get("eventId")
  const eventId = eventIdParam ? Number(eventIdParam) : NaN
  if (!eventIdParam || Number.isNaN(eventId)) {
    return NextResponse.json({ success: false, error: "Invalid eventId" }, { status: 400 })
  }

  try {
    await prisma.favorite.deleteMany({
      where: { userId: user.id, eventId },
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to remove favorite" }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

