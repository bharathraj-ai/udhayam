import { NextRequest } from "next/server"
import { verifyAccessToken } from "@/lib/jwt"
import prisma from "@/lib/prisma"
import { UserRole } from "@prisma/client"

export interface AuthenticatedUser {
  id: number
  email: string
  role: UserRole
  isOnboarded: boolean
}

export async function authenticateRequest(request: NextRequest): Promise<AuthenticatedUser | null> {
  try {
    const authHeader = request.headers.get("authorization")
    const cookieToken = request.cookies.get("accessToken")?.value || request.cookies.get("auth-token")?.value

    let tokenSource = "none"
    let token = ""

    // 1. Try Header
    if (authHeader?.startsWith("Bearer ") && authHeader.length > 7) {
      token = authHeader.slice(7)
      tokenSource = "header"
    }

    // 2. Try Cookie if no header token
    if (!token && cookieToken) {
      token = cookieToken
      tokenSource = "cookie"
    }

    if (!token) {
      return null
    }

    try {
      const payload = verifyAccessToken(token)
      if (!payload?.userId) {
        return null
      }

      // Check if user exists (optional, but good for security)
      // optimizing: usually we trust the token, but let's keep database check for now
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, email: true, role: true, isOnboarded: true }
      })

      if (!user) {
        return null
      }

      return user
    } catch (e: any) {
      if (tokenSource === "header" && cookieToken) {
        // Fallback logic could go here, but strictly speaking, if header is provided it should be valid.
        // However, for resilience, let's try the cookie if it differs?
        if (cookieToken !== token) {
          try {
            const cookiePayload = verifyAccessToken(cookieToken)
            if (cookiePayload?.userId) {
              const user = await prisma.user.findUnique({
                where: { id: cookiePayload.userId },
                select: { id: true, email: true, role: true, isOnboarded: true }
              })
              if (user) {
                return user
              }
            }
          } catch (fallbackErr) {
            // Ignore fallback error
          }
        }
      }
      return null
    }
  } catch (e) {
    console.error("Auth Middleware Error:", e)
    return null
  }
}

export function hasEventManagementAccess(role: UserRole): boolean {
  return ["superadmin", "admin", "department_admin", "coordinator"].includes(role)
}

export function isDepartmentAdmin(role: UserRole): boolean {
  return role === "department_admin"
}

export function canViewEvents(role: UserRole): boolean {
  return ["superadmin", "admin", "department_admin", "coordinator", "student_user"].includes(role)
}