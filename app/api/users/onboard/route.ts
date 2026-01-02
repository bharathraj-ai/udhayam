import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { googleId, userId, fullName, collegeCode, collegeName, department, year, mobile } = body

    if (!googleId && !userId) {
      return NextResponse.json({ error: "Missing user identifier" }, { status: 400 })
    }

    const user = await prisma.user.update({
      where: googleId ? { googleId } : { id: userId },
      data: {
        fullName,
        collegeCode,
        collegeName,
        department,
        year,
        mobile,
        isOnboarded: true,
      },
    })

    return NextResponse.json(user)
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }
    console.error("Error onboarding user:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}
