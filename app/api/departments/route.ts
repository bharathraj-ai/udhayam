import { NextRequest, NextResponse } from "next/server"
import { extractTokenFromHeader, verifyAccessToken } from "@/lib/jwt"
import prisma from "@/lib/prisma"
import { generateDepartmentUniqueId, validateDepartmentCode } from "@/lib/department-utils"
import { DepartmentStatus } from "@prisma/client"

// GET all departments
export async function GET(request: NextRequest) {
  try {
    // Verify authentication - OPTIONAL for GET (Public)
    // const authHeader = request.headers.get("authorization")
    // const token = extractTokenFromHeader(authHeader)

    // if (!token) {
    //   // allow public access
    // }

    // const payload = token ? verifyAccessToken(token) : null

    // Check if user is superadmin - REMOVED for public listing
    // const user = await prisma.user.findUnique({
    //   where: { id: payload.userId },
    // })

    // if (!user || user.role !== "superadmin") {
    //   return NextResponse.json(
    //     { error: "Forbidden: Super admin access required" },
    //     { status: 403 }
    //   )
    // }

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status") as DepartmentStatus | null

    const where: any = {}
    if (status) where.status = status

    const departments = await prisma.department.findMany({
      where,
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ success: true, data: departments }, { status: 200 })
  } catch (error: any) {
    console.error("Error fetching departments:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// POST create new department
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
      headOfDepartment,
      email,
      phone,
      address,
      location,
      website,
      status,
      establishedDate,
      totalStudents,
      totalFaculty,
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
    if (!validateDepartmentCode(upperCode)) {
      return NextResponse.json(
        { success: false, error: "Code must be 2-10 uppercase alphanumeric characters" },
        { status: 400 }
      )
    }

    // Check if code already exists
    const existingDepartment = await prisma.department.findUnique({
      where: { code: upperCode },
    })

    if (existingDepartment) {
      return NextResponse.json(
        { success: false, error: "Department with this code already exists" },
        { status: 409 }
      )
    }

    // Generate unique ID
    let uniqueId = generateDepartmentUniqueId()
    let isUnique = false
    let attempts = 0
    const maxAttempts = 10

    // Ensure unique ID doesn't already exist
    while (!isUnique && attempts < maxAttempts) {
      const existing = await prisma.department.findUnique({
        where: { uniqueId },
      })
      if (!existing) {
        isUnique = true
      } else {
        uniqueId = generateDepartmentUniqueId()
        attempts++
      }
    }

    if (!isUnique) {
      return NextResponse.json(
        { success: false, error: "Failed to generate unique ID. Please try again." },
        { status: 500 }
      )
    }

    // Create department
    const department = await prisma.department.create({
      data: {
        uniqueId,
        name,
        code: upperCode,
        description,
        headOfDepartment,
        email,
        phone,
        address,
        location,
        website,
        status: (status || "active") as DepartmentStatus,
        establishedDate: establishedDate ? new Date(establishedDate) : undefined,
        totalStudents: totalStudents || 0,
        totalFaculty: totalFaculty || 0,
        additionalInfo: additionalInfo || {},
      },
    })

    return NextResponse.json({ success: true, data: department }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating department:", error)

    // Handle unique constraint violations
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Department with this code or unique ID already exists" },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

