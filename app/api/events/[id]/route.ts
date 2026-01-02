import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { ParticipationType, EventStatus } from "@prisma/client"

// GET single event by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const event = await prisma.event.findUnique({
      where: { id: parseInt(id) },
      select: {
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
        pageLayout: true,
        primaryColor: true,
        secondaryColor: true,
        showStats: true,
        showRules: true,
        showSchedule: true,
        ctaText: true,
        ctaButtonColor: true,
        coordinatorName: true,
        coordinatorPhone: true,
        isFeatured: true,
        day: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!event) {
      return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: event }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// PUT update event by ID
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    // Check if event exists
    const existingEvent = await prisma.event.findUnique({
      where: { id: parseInt(id) },
    })

    if (!existingEvent) {
      return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 })
    }

    // Validation for team members if participationType is Team
    if (body.participationType === "Team") {
      if (body.minTeamMembers !== undefined && body.minTeamMembers < 1) {
        return NextResponse.json(
          { success: false, error: "Minimum team members must be at least 1" },
          { status: 400 }
        )
      }
      if (
        body.maxTeamMembers !== undefined &&
        body.minTeamMembers !== undefined &&
        body.maxTeamMembers < body.minTeamMembers
      ) {
        return NextResponse.json(
          { success: false, error: "Maximum team members must be greater than or equal to minimum" },
          { status: 400 }
        )
      }
    }

    if (body.capacity !== undefined && body.capacity < 1) {
      return NextResponse.json(
        { success: false, error: "Capacity must be at least 1" },
        { status: 400 }
      )
    }

    // Build update data object
    const updateData: any = {}

    if (body.name !== undefined) updateData.name = body.name
    if (body.category !== undefined) updateData.category = body.category
    if (body.date !== undefined) updateData.date = body.date
    if (body.time !== undefined) updateData.time = body.time
    if (body.location !== undefined) updateData.location = body.location
    if (body.description !== undefined) updateData.description = body.description
    if (body.image !== undefined) updateData.image = body.image
    if (body.fee !== undefined) updateData.fee = body.fee
    if (body.capacity !== undefined) updateData.capacity = body.capacity
    if (body.participants !== undefined) updateData.participants = body.participants
    if (body.participationType !== undefined) {
      updateData.participationType = body.participationType
      // Clear team member fields if switching to Solo
      if (body.participationType === "Solo") {
        updateData.minTeamMembers = null
        updateData.maxTeamMembers = null
      }
    }
    if (body.minTeamMembers !== undefined && body.participationType === "Team") {
      updateData.minTeamMembers = body.minTeamMembers
    }
    if (body.maxTeamMembers !== undefined && body.participationType === "Team") {
      updateData.maxTeamMembers = body.maxTeamMembers
    }
    if (body.status !== undefined) updateData.status = body.status
    if (body.rules !== undefined) updateData.rules = body.rules
    if (body.schedule !== undefined) updateData.schedule = body.schedule
    if (body.heroImage !== undefined) updateData.heroImage = body.heroImage
    if (body.pageLayout !== undefined) updateData.pageLayout = body.pageLayout
    if (body.primaryColor !== undefined) updateData.primaryColor = body.primaryColor
    if (body.secondaryColor !== undefined) updateData.secondaryColor = body.secondaryColor
    if (body.customSections !== undefined) updateData.customSections = body.customSections
    if (body.showStats !== undefined) updateData.showStats = body.showStats
    if (body.showRules !== undefined) updateData.showRules = body.showRules
    if (body.showSchedule !== undefined) updateData.showSchedule = body.showSchedule
    if (body.ctaText !== undefined) updateData.ctaText = body.ctaText
    if (body.ctaButtonColor !== undefined) updateData.ctaButtonColor = body.ctaButtonColor

    const event = await prisma.event.update({
      where: { id: parseInt(id) },
      data: updateData,
    })

    return NextResponse.json({ success: true, data: event }, { status: 200 })
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// DELETE event by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    await prisma.event.delete({
      where: { id: parseInt(id) },
    })

    return NextResponse.json({ success: true, message: "Event deleted successfully" }, { status: 200 })
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
