import { NextRequest, NextResponse } from "next/server"
import { extractTokenFromHeader, verifyAccessToken } from "@/lib/jwt"
import prisma from "@/lib/prisma"
import { validateSubDepartmentCode } from "@/lib/department-utils"
import { SubDepartmentStatus } from "@prisma/client"

// GET single sub-department
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify authentication
    const authHeader = request.headers.get("authorization")
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const payload = verifyAccessToken(token)

    // Check if user is superadmin
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    })

    if (!user || user.role !== "superadmin") {
      return NextResponse.json(
        { error: "Forbidden: Super admin access required" },
        { status: 403 }
      )
    }

    const { id } = await params

    const subDepartment = await prisma.subDepartment.findUnique({
      where: { id },
    })

    if (!subDepartment) {
      return NextResponse.json(
        { success: false, error: "Sub-department not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: subDepartment }, { status: 200 })
  } catch (error: any) {
    console.error("Error fetching sub-department:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// PATCH update sub-department
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify authentication
    const authHeader = request.headers.get("authorization")
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const payload = verifyAccessToken(token)

    // Check if user is superadmin
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    })

    if (!user || user.role !== "superadmin") {
      return NextResponse.json(
        { error: "Forbidden: Super admin access required" },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()

    // Check if sub-department exists
    const existingSubDepartment = await prisma.subDepartment.findUnique({
      where: { id },
    })

    if (!existingSubDepartment) {
      return NextResponse.json(
        { success: false, error: "Sub-department not found" },
        { status: 404 }
      )
    }

    // Build update data object
    const updateData: any = {}

    if (body.name !== undefined) updateData.name = body.name
    if (body.code !== undefined) {
      const upperCode = body.code.toUpperCase()
      if (!validateSubDepartmentCode(upperCode)) {
        return NextResponse.json(
          { success: false, error: "Code must be 2-20 alphanumeric characters" },
          { status: 400 }
        )
      }
      // Check if new code conflicts with existing sub-department
      if (upperCode !== existingSubDepartment.code) {
        const codeConflict = await prisma.subDepartment.findFirst({
          where: {
            code: upperCode,
          },
        })
        if (codeConflict) {
          return NextResponse.json(
            { success: false, error: "Sub-department with this code already exists" },
            { status: 409 }
          )
        }
      }
      updateData.code = upperCode
    }
    if (body.description !== undefined) updateData.description = body.description
    if (body.headOfSubDepartment !== undefined) updateData.headOfSubDepartment = body.headOfSubDepartment
    if (body.email !== undefined) updateData.email = body.email
    if (body.phone !== undefined) updateData.phone = body.phone
    if (body.location !== undefined) updateData.location = body.location
    if (body.status !== undefined) updateData.status = body.status as SubDepartmentStatus
    if (body.totalMembers !== undefined) updateData.totalMembers = body.totalMembers
    if (body.additionalInfo !== undefined) updateData.additionalInfo = body.additionalInfo

    const subDepartment = await prisma.subDepartment.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ success: true, data: subDepartment }, { status: 200 })
  } catch (error: any) {
    console.error("Error updating sub-department:", error)
    
    if (error.code === "P2025") {
      return NextResponse.json(
        { success: false, error: "Sub-department not found" },
        { status: 404 }
      )
    }

    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Sub-department with this code already exists" },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE sub-department
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify authentication
    const authHeader = request.headers.get("authorization")
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const payload = verifyAccessToken(token)

    // Check if user is superadmin
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    })

    if (!user || user.role !== "superadmin") {
      return NextResponse.json(
        { error: "Forbidden: Super admin access required" },
        { status: 403 }
      )
    }

    const { id } = await params

    // Check if sub-department exists
    const subDepartment = await prisma.subDepartment.findUnique({
      where: { id },
    })

    if (!subDepartment) {
      return NextResponse.json(
        { success: false, error: "Sub-department not found" },
        { status: 404 }
      )
    }

    await prisma.subDepartment.delete({
      where: { id },
    })

    return NextResponse.json(
      { success: true, message: "Sub-department deleted successfully" },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error deleting sub-department:", error)
    
    if (error.code === "P2025") {
      return NextResponse.json(
        { success: false, error: "Sub-department not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

