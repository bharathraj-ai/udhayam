import { NextRequest, NextResponse } from "next/server"
import { verifyRefreshToken, generateAccessToken } from "@/lib/jwt"
import prisma from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    // Get refresh token from cookie or body
    let refreshToken = request.cookies.get("refreshToken")?.value

    // If no cookie, try to get from body
    if (!refreshToken) {
      try {
        const body = await request.json()
        refreshToken = body.refreshToken
      } catch (e) {
        // Body might be empty, ignore
      }
    }

    if (!refreshToken) {
      return NextResponse.json(
        { error: "Refresh token is required" },
        { status: 401 }
      )
    }

    // Verify refresh token
    const payload = verifyRefreshToken(refreshToken)

    // Check if user still exists
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 401 }
      )
    }

    // Generate new access token
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    const response = NextResponse.json({
      accessToken,
    })

    response.cookies.set("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 15, // 15 minutes
      path: "/",
    })

    return response
  } catch (error: any) {
    console.error("Token refresh error:", error)
    return NextResponse.json(
      { error: "Invalid or expired refresh token" },
      { status: 401 }
    )
  }
}




