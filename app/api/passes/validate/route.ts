import { NextRequest, NextResponse } from "next/server"
import { extractTokenFromHeader, verifyAccessToken } from "@/lib/jwt"
import { validatePassForEvent } from "@/lib/pass-validation"

// POST validate pass for event
export async function POST(request: NextRequest) {
  try {
    // Authentication required
    const authHeader = request.headers.get("authorization")
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    let payload
    try {
      payload = verifyAccessToken(token)
    } catch (error) {
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 })
    }

    const body = await request.json()
    const { eventId, userId } = body as { eventId?: number; userId?: number }

    if (!eventId) {
      return NextResponse.json(
        { success: false, error: "eventId is required" },
        { status: 400 }
      )
    }

    const effectiveUserId = userId || payload.userId

    // Users can only validate their own passes unless they're admin
    if (effectiveUserId !== payload.userId) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }

    // Validate pass
    const validation = await validatePassForEvent(effectiveUserId, eventId)

    return NextResponse.json({
      success: true,
      valid: validation.valid,
      reason: validation.reason,
      passId: validation.passId,
    })
  } catch (error: any) {
    console.error("Error validating pass:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
