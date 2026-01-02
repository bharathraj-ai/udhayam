import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { authenticateRequest, isDepartmentAdmin } from "@/lib/auth-middleware"
import { eventCache } from "@/lib/cache"

// PATCH update coordinator details only (for department admin)
export async function PATCH(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user || !isDepartmentAdmin(user.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Only department admins can update coordinator details." },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { id, coordinatorName, coordinatorPhone } = body

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Event ID is required" },
        { status: 400 }
      )
    }

    const event = await prisma.event.update({
      where: { id },
      data: {
        coordinatorName,
        coordinatorPhone,
        updatedBy: user.id,
      },
      select: {
        id: true,
        name: true,
        coordinatorName: true,
        coordinatorPhone: true,
        updatedAt: true
      }
    })

    eventCache.invalidate('events')
    
    return NextResponse.json({ success: true, data: event }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
