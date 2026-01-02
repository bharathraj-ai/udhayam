import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET(request: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  try {
    const { uid } = await params
    const user = await prisma.user.findUnique({
      where: { googleId: uid },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error: any) {
    console.error("Error fetching user:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params
  try {
    const body = await request.json()

    console.log("Updating user:", uid, "with data:", body)

    // Build update data object
    const updateData: any = {}

    if (body.fullName !== undefined) updateData.fullName = body.fullName
    if (body.collegeCode !== undefined) updateData.collegeCode = body.collegeCode
    if (body.collegeName !== undefined) updateData.collegeName = body.collegeName
    if (body.department !== undefined) updateData.department = body.department
    if (body.year !== undefined) updateData.year = body.year
    if (body.mobile !== undefined) updateData.mobile = body.mobile
    if (body.displayName !== undefined) updateData.displayName = body.displayName
    if (body.photoURL !== undefined) updateData.photoURL = body.photoURL
    if (body.isOnboarded !== undefined) updateData.isOnboarded = body.isOnboarded

    const user = await prisma.user.update({
      where: { googleId: uid },
      data: updateData,
    })

    console.log("User updated successfully:", user.id)
    return NextResponse.json(user)
  } catch (error: any) {
    if (error.code === "P2025") {
      console.error("User not found:", uid)
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }
    console.error("Error updating user:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error", details: error.stack },
      { status: 500 }
    )
  }
}
