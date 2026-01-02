import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { EventCategory, ParticipationType, EventStatus, PageLayout } from "@prisma/client"
import { authenticateRequest, hasEventManagementAccess, canViewEvents } from "@/lib/auth-middleware"
import { eventCache } from "@/lib/cache"

// GET all events
// GET all events
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status") as EventStatus | null
    const category = searchParams.get("category") as EventCategory | null
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const includeDeleted = searchParams.get("includeDeleted") === "true"
    const isFeatured = searchParams.get("isFeatured") === "true"
    const day = searchParams.get("day") ? parseInt(searchParams.get("day")!) : undefined

    // Check authentication for admin features
    let isAdmin = false
    try {
      const user = await authenticateRequest(request)
      isAdmin = !!(user && hasEventManagementAccess(user.role))
    } catch (e) {
      // Non-fatal auth check for public endpoints
    }

    const where: any = {
      isDeleted: includeDeleted && isAdmin ? undefined : false
    }
    if (status) where.status = status
    if (category) where.category = category
    if (isFeatured) where.isFeatured = true
    if (day) where.day = day

    const skip = (page - 1) * limit

    // Check cache for public requests (non-admin)
    // Disabled cache temporarily to ensure department field propagation
    if (false && !isAdmin) {
      try {
        const cacheKey = eventCache.generateKey({ where, page, limit })
        const cachedResult = eventCache.get(cacheKey)
        if (cachedResult) {
          return NextResponse.json(cachedResult, { status: 200 })
        }
      } catch (e) {
        console.error("Cache read error:", e)
      }
    }

    const select = {
      id: true,
      name: true,
      category: true,
      date: true,
      time: true,
      location: true,
      description: true,
      image: true,
      fee: true,
      capacity: true,
      participants: true,
      participationType: true,
      minTeamMembers: true,
      maxTeamMembers: true,
      status: true,
      heroImage: true,
      coordinatorName: true,
      coordinatorPhone: true,
      isFeatured: true,
      day: true,
      department: true,
      createdAt: true,
      updatedAt: true,
      ...(isAdmin ? {
        creator: { select: { id: true, fullName: true, email: true } },
        updater: { select: { id: true, fullName: true, email: true } }
      } : {})
    }

    const [eventsRaw, total] = await Promise.all([
      prisma.event.findMany({
        where,
        select,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit
      }),
      prisma.event.count({ where })
    ])

    // Safe serialization: Convert Decimals to numbers
    const events = eventsRaw.map(event => ({
      ...event,
      fee: Number(event.fee) || 0,
    }))

    const result = {
      success: true,
      data: events,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }

    // Cache public requests
    if (!isAdmin) {
      try {
        const cacheKey = eventCache.generateKey({ where, page, limit })
        eventCache.set(cacheKey, result)
      } catch (e) { console.error("Cache set error", e) }
    }

    return NextResponse.json(result, { status: 200 })
  } catch (error: any) {
    console.error("Error in GET /api/events:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// POST create new event
export async function POST(request: NextRequest) {
  try {
    // Check authentication and authorization
    const user = await authenticateRequest(request)
    if (!user || !hasEventManagementAccess(user.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      name,
      category,
      date,
      time,
      location,
      description,
      image,
      fee,
      capacity,
      participationType,
      minTeamMembers,
      maxTeamMembers,
      status,
      rules,
      schedule,
      heroImage,
      pageLayout,
      primaryColor,
      secondaryColor,
      customSections,
      showStats,
      showRules,
      showSchedule,
      ctaText,
      ctaButtonColor,
      day,
      department,
    } = body

    // Validation
    if (!name || !category || !date || !time || !description || !department) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      )
    }

    if (capacity && capacity < 1) {
      return NextResponse.json(
        { success: false, error: "Capacity must be at least 1" },
        { status: 400 }
      )
    }

    if (participationType === "Team") {
      if (!minTeamMembers || !maxTeamMembers) {
        return NextResponse.json(
          { success: false, error: "Team events require min and max team members" },
          { status: 400 }
        )
      }
      if (minTeamMembers < 1 || maxTeamMembers < minTeamMembers) {
        return NextResponse.json(
          { success: false, error: "Invalid team member range" },
          { status: 400 }
        )
      }
    }

    const event = await prisma.event.create({
      data: {
        name,
        category: category as EventCategory,
        date,
        time,
        location,
        description,
        image: image || "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg",
        fee: fee || 0,
        capacity: capacity || 100,
        participants: 0,
        participationType: (participationType || "Solo") as ParticipationType,
        minTeamMembers: participationType === "Team" ? minTeamMembers : undefined,
        maxTeamMembers: participationType === "Team" ? maxTeamMembers : undefined,
        status: (status || "Scheduled") as EventStatus,
        rules: rules || [],
        schedule: schedule || [],
        heroImage: heroImage || image || "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg",
        pageLayout: (pageLayout || "default") as PageLayout,
        primaryColor: primaryColor || "#2563eb",
        secondaryColor: secondaryColor || "#7c3aed",
        customSections: customSections || [],
        showStats: showStats !== undefined ? showStats : true,
        showRules: showRules !== undefined ? showRules : true,
        showSchedule: showSchedule !== undefined ? showSchedule : true,
        ctaText: ctaText || "Register Now",
        ctaButtonColor: ctaButtonColor || "#2563eb",
        isFeatured: body.isFeatured || false,
        coordinatorName: body.coordinatorName || null,
        coordinatorPhone: body.coordinatorPhone || null,
        day: day || 1, // Default to Day 1
        department,
        createdBy: user.id,
        updatedBy: user.id,
      } as any
    } as any)

    // Invalidate cache when new event is created
    eventCache.invalidate('events')

    return NextResponse.json({ success: true, data: event }, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// PUT update event
export async function PUT(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user || !hasEventManagementAccess(user.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Event ID is required" },
        { status: 400 }
      )
    }

    const event = await prisma.event.update({
      where: { id } as any,
      data: {
        ...updateData,
        updatedBy: user.id,
      } as any
    } as any)

    // Invalidate cache when event is updated
    eventCache.invalidate('events')

    return NextResponse.json({ success: true, data: event }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// DELETE event (soft delete)
export async function DELETE(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user || !hasEventManagementAccess(user.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    const permanent = searchParams.get("permanent") === "true"

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Event ID is required" },
        { status: 400 }
      )
    }

    if (permanent && user.role === "superadmin") {
      await prisma.event.delete({ where: { id: parseInt(id) } })
    } else {
      await prisma.event.update({
        where: { id: parseInt(id) },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          updatedBy: user.id
        } as any
      })
    }

    // Invalidate cache when event is deleted
    eventCache.invalidate('events')

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
