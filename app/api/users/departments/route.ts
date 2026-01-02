import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const users = await prisma.user.findMany({
      select: { department: true },
      distinct: ["department"],
      where: { department: { not: null } },
      orderBy: { department: "asc" },
    })

    const departments = users
      .map((user) => user.department)
      .filter((dept): dept is string => dept !== null)
      .sort()

    return NextResponse.json(departments)
  } catch (error: any) {
    console.error("Error fetching departments:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

