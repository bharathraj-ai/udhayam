import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { authenticateRequest } from "@/lib/auth-middleware"
import { getPassPrice } from "@/lib/pass-config"
import { calculatePassValidity } from "@/lib/pass-validation"
import { PassType, PassDuration, EventCategory } from "@prisma/client"

async function resolveUser(request: NextRequest) {
  // Try JWT token first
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

  // Also try userId from query params (for Google OAuth users)
  const userIdParam = request.nextUrl.searchParams.get("userId")
  if (userIdParam) {
    const userId = parseInt(userIdParam)
    if (!isNaN(userId)) {
      const existing = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, role: true, isOnboarded: true },
      })
      if (existing) {
        return existing
      }
    }
  }

  return null
}

// GET user's passes
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userIdParam = searchParams.get("userId")

    // Authentication - supports both JWT and Google OAuth
    const authenticatedUser = await resolveUser(request)
    
    if (!authenticatedUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const userId = userIdParam ? parseInt(userIdParam) : authenticatedUser.id

    // Users can only view their own passes unless they're admin
    if (userId !== authenticatedUser.id && !authenticatedUser.role.includes("admin")) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }

    const passes = await prisma.pass.findMany({
      where: { userId },
      orderBy: { purchaseDate: "desc" },
    })

    return NextResponse.json({
      success: true,
      data: passes,
      count: passes.length,
    })
  } catch (error: any) {
    console.error("Error fetching passes:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// POST purchase a pass
export async function POST(request: NextRequest) {
  try {
    // Authentication - supports both JWT and Google OAuth
    const authenticatedUser = await resolveUser(request)
    
    if (!authenticatedUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { passType, category, duration, price, festStartDate } = body as {
      passType?: PassType
      category?: EventCategory
      duration?: PassDuration
      price?: number
      festStartDate?: string
    }

    // Validation
    if (!passType || !category || !duration) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: passType, category, duration" },
        { status: 400 }
      )
    }

    // Only Technical and Cultural categories are supported
    if (category !== "Technical" && category !== "Cultural") {
      return NextResponse.json(
        { success: false, error: "Passes are only available for Technical and Cultural events" },
        { status: 400 }
      )
    }

    // Get pass price (use provided price or default)
    const passPrice = price || getPassPrice(passType, category, duration)

    if (passPrice <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid pass price" },
        { status: 400 }
      )
    }

    // Calculate validity dates
    const festStart = festStartDate ? new Date(festStartDate) : undefined
    const { validFrom, validUntil } = calculatePassValidity(duration, festStart)

    // Create pass record
    const pass = await prisma.pass.create({
      data: {
        userId: authenticatedUser.id,
        passType,
        category,
        duration,
        price: passPrice,
        validFrom,
        validUntil,
        isActive: true,
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: pass,
        message: "Pass purchased successfully",
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error purchasing pass:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}




