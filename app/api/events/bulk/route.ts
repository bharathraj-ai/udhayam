import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { authenticateRequest, hasEventManagementAccess } from "@/lib/auth-middleware"
import { EventStatus } from "@prisma/client"
import { eventCache } from "@/lib/cache"

// POST bulk operations
export async function POST(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user || !hasEventManagementAccess(user.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { action, eventIds, data } = body

    if (!action || !eventIds || !Array.isArray(eventIds)) {
      return NextResponse.json(
        { success: false, error: "Invalid request data" },
        { status: 400 }
      )
    }

    let result

    switch (action) {
      case "delete":
        result = await prisma.event.updateMany({
          where: { id: { in: eventIds } },
          data: {
            isDeleted: true,
            deletedAt: new Date(),
            updatedBy: user.id
          } as any
        })
        break

      case "updateStatus":
        if (!data?.status) {
          return NextResponse.json(
            { success: false, error: "Status is required" },
            { status: 400 }
          )
        }
        result = await prisma.event.updateMany({
          where: { id: { in: eventIds } },
          data: {
            status: data.status as EventStatus,
            updatedBy: user.id
          } as any
        })
        break

      case "restore":
        result = await prisma.event.updateMany({
          where: { id: { in: eventIds } },
          data: {
            isDeleted: false,
            deletedAt: null,
            updatedBy: user.id
          } as any
        })
        break

      case "permanentDelete":
        if (user.role !== "superadmin") {
          return NextResponse.json(
            { success: false, error: "Only superadmin can permanently delete events" },
            { status: 403 }
          )
        }
        result = await prisma.event.deleteMany({
          where: { id: { in: eventIds } }
        })
        break

      default:
        return NextResponse.json(
          { success: false, error: "Invalid action" },
          { status: 400 }
        )
    }

    // Invalidate cache after bulk operations
    eventCache.invalidate('events')
    
    return NextResponse.json({ 
      success: true, 
      message: `${action} completed successfully`,
      affected: result.count 
    }, { status: 200 })

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}