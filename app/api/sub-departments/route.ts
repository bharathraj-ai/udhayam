import { NextRequest, NextResponse } from "next/server"
import { extractTokenFromHeader, verifyAccessToken } from "@/lib/jwt"
import prisma from "@/lib/prisma"
import { generateSubDepartmentUniqueId, validateSubDepartmentCode } from "@/lib/department-utils"
import { SubDepartmentStatus } from "@prisma/client"

// GET all sub-departments
export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status") as SubDepartmentStatus | null

    const where: any = {}
    if (status) where.status = status

    const subDepartments = await prisma.subDepartment.findMany({
      where,
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ success: true, data: subDepartments }, { status: 200 })
  } catch (error: any) {
    console.error("Error fetching sub-departments:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// POST create new sub-department
export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const {
      name,
      code,
      description,
      headOfSubDepartment,
      email,
      phone,
      location,
      status,
      totalMembers,
      additionalInfo,
    } = body

    // Validation
    if (!name || !code) {
      return NextResponse.json(
        { success: false, error: "Name and code are required" },
        { status: 400 }
      )
    }

    // Validate code format
    const upperCode = code.toUpperCase()
    if (!validateSubDepartmentCode(upperCode)) {
      return NextResponse.json(
        { success: false, error: "Code must be 2-20 alphanumeric characters" },
        { status: 400 }
      )
    }

    // Check if code already exists
    const existingSubDepartment = await prisma.subDepartment.findFirst({
      where: {
        code: upperCode,
      },
    })

    if (existingSubDepartment) {
      return NextResponse.json(
        { success: false, error: "Sub-department with this code already exists" },
        { status: 409 }
      )
    }

    // Generate unique ID
    let uniqueId = generateSubDepartmentUniqueId()
    let isUnique = false
    let attempts = 0
    const maxAttempts = 10

    // Ensure unique ID doesn't already exist
    while (!isUnique && attempts < maxAttempts) {
      const existing = await prisma.subDepartment.findUnique({
        where: { uniqueId },
      })
      if (!existing) {
        isUnique = true
      } else {
        uniqueId = generateSubDepartmentUniqueId()
        attempts++
      }
    }

    if (!isUnique) {
      return NextResponse.json(
        { success: false, error: "Failed to generate unique ID. Please try again." },
        { status: 500 }
      )
    }

    // Create sub-department
    const subDepartment = await prisma.subDepartment.create({
      data: {
        uniqueId,
        name,
        code: upperCode,
        description,
        headOfSubDepartment,
        email,
        phone,
        location,
        status: (status || "active") as SubDepartmentStatus,
        totalMembers: totalMembers || 0,
        additionalInfo: additionalInfo || {},
      },
    })

    return NextResponse.json({ success: true, data: subDepartment }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating sub-department:", error)
    
    // Handle unique constraint violations
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Sub-department with this code or unique ID already exists" },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

