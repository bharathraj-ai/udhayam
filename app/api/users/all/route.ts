import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { Prisma } from "@prisma/client"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const department = searchParams.get("department")
    const role = searchParams.get("role")
    const search = searchParams.get("search")

    const where: Prisma.UserWhereInput = {}

    if (department && department !== "all") {
      where.department = department
    }

    if (role && role !== "all") {
      const mapRoleForDatabase = (componentRole: string): string => {
        if (componentRole === "student") {
          return "student_user"
        }
        return componentRole
      }
      where.role = mapRoleForDatabase(role) as any
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: Prisma.QueryMode.insensitive } },
        { displayName: { contains: search, mode: Prisma.QueryMode.insensitive } },
        { email: { contains: search, mode: Prisma.QueryMode.insensitive } },
        { mobile: { contains: search } },
      ]
    }

    const skip = (page - 1) * limit

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          displayName: true,
          fullName: true,
          mobile: true,
          department: true,
          collegeName: true,
          collegeCode: true,
          isOnboarded: true,
          createdAt: true,
          updatedAt: true,
          googleId: true,
          photoURL: true,
          year: true,
          role: true,
        },
      }),
      prisma.user.count({ where }),
    ])

    const mapRoleForComponent = (dbRole: string): string => {
      if (dbRole === "student_user") {
        return "student"
      }
      return dbRole
    }

    const usersWithRoles = users.map((user) => {
      const mappedRole = mapRoleForComponent(user.role || "student_user")
      return {
        ...user,
        role: mappedRole,
        name: user.fullName || user.displayName || user.email.split("@")[0],
        phone: user.mobile || "N/A",
        status: user.isOnboarded ? ("active" as const) : ("inactive" as const),
        joinDate: new Date(user.createdAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        lastActive: getLastActive(user.updatedAt),
      }
    })

    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      data: usersWithRoles,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    })
  } catch (error: any) {
    console.error("Error fetching users:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

function getLastActive(updatedAt: Date): string {
  const now = new Date()
  const diff = now.getTime() - updatedAt.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)

  if (days > 0) {
    return `${days} ${days === 1 ? "day" : "days"} ago`
  } else if (hours > 0) {
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago`
  } else {
    const minutes = Math.floor(diff / (1000 * 60))
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`
  }
}


