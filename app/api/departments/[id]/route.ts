import { NextRequest, NextResponse } from "next/server"
import { extractTokenFromHeader, verifyAccessToken } from "@/lib/jwt"
import prisma from "@/lib/prisma"
import { validateDepartmentCode } from "@/lib/department-utils"
import { DepartmentStatus } from "@prisma/client"

// GET single department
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

    const department = await prisma.department.findUnique({
      where: { id },
    })

    if (!department) {
      return NextResponse.json(
        { success: false, error: "Department not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: department }, { status: 200 })
  } catch (error: any) {
    console.error("Error fetching department:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// PATCH update department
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

    // Check if department exists
    const existingDepartment = await prisma.department.findUnique({
      where: { id },
    })

    if (!existingDepartment) {
      return NextResponse.json(
        { success: false, error: "Department not found" },
        { status: 404 }
      )
    }

    // Build update data object
    const updateData: any = {}

    if (body.name !== undefined) updateData.name = body.name
    if (body.code !== undefined) {
      const upperCode = body.code.toUpperCase()
      if (!validateDepartmentCode(upperCode)) {
        return NextResponse.json(
          { success: false, error: "Code must be 2-10 uppercase alphanumeric characters" },
          { status: 400 }
        )
      }
      // Check if new code conflicts with existing department
      if (upperCode !== existingDepartment.code) {
        const codeConflict = await prisma.department.findUnique({
          where: { code: upperCode },
        })
        if (codeConflict) {
          return NextResponse.json(
            { success: false, error: "Department with this code already exists" },
            { status: 409 }
          )
        }
      }
      updateData.code = upperCode
    }
    if (body.description !== undefined) updateData.description = body.description
    if (body.headOfDepartment !== undefined) updateData.headOfDepartment = body.headOfDepartment
    if (body.email !== undefined) updateData.email = body.email
    if (body.phone !== undefined) updateData.phone = body.phone
    if (body.address !== undefined) updateData.address = body.address
    if (body.location !== undefined) updateData.location = body.location
    if (body.website !== undefined) updateData.website = body.website
    if (body.status !== undefined) updateData.status = body.status as DepartmentStatus
    if (body.establishedDate !== undefined) {
      updateData.establishedDate = body.establishedDate ? new Date(body.establishedDate) : null
    }
    if (body.totalStudents !== undefined) updateData.totalStudents = body.totalStudents
    if (body.totalFaculty !== undefined) updateData.totalFaculty = body.totalFaculty
    if (body.additionalInfo !== undefined) updateData.additionalInfo = body.additionalInfo

    const department = await prisma.department.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ success: true, data: department }, { status: 200 })
  } catch (error: any) {
    console.error("Error updating department:", error)
    
    if (error.code === "P2025") {
      return NextResponse.json(
        { success: false, error: "Department not found" },
        { status: 404 }
      )
    }

    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Department with this code already exists" },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE department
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

    // Check if department exists
    const department = await prisma.department.findUnique({
      where: { id },
    })

    if (!department) {
      return NextResponse.json(
        { success: false, error: "Department not found" },
        { status: 404 }
      )
    }

    await prisma.department.delete({
      where: { id },
    })

    return NextResponse.json(
      { success: true, message: "Department deleted successfully" },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error deleting department:", error)
    
    if (error.code === "P2025") {
      return NextResponse.json(
        { success: false, error: "Department not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

