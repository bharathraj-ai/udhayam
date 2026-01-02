import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const userId = parseInt(id)
    const body = await request.json()

    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    console.log("Updating user:", userId, "with data:", body)

    // Build update data object
    const updateData: any = {}

    if (body.fullName !== undefined) updateData.fullName = body.fullName
    if (body.displayName !== undefined) updateData.displayName = body.displayName
    if (body.email !== undefined) updateData.email = body.email
    if (body.mobile !== undefined) updateData.mobile = body.mobile
    if (body.department !== undefined) updateData.department = body.department
    if (body.collegeCode !== undefined) updateData.collegeCode = body.collegeCode
    if (body.collegeName !== undefined) updateData.collegeName = body.collegeName
    if (body.year !== undefined) updateData.year = body.year
    if (body.isOnboarded !== undefined) updateData.isOnboarded = body.isOnboarded
    if (body.photoURL !== undefined) updateData.photoURL = body.photoURL
    if (body.role !== undefined) updateData.role = body.role

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    })

    console.log("User updated successfully:", user.id)
    return NextResponse.json(user)
  } catch (error: any) {
    if (error.code === "P2025") {
      console.error("User not found:", id)
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }
    console.error("Error updating user:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error", details: error.stack },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const userId = parseInt(id)

    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({ success: true, message: "User deleted successfully" })
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }
    console.error("Error deleting user:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

