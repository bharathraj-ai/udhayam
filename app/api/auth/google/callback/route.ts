import { NextRequest, NextResponse } from "next/server"
import { getGoogleUserFromCode } from "@/lib/auth"
import prisma from "@/lib/prisma"

function getPortalUrl(role: string | null | undefined, isOnboarded: boolean = false): string {
  if (!isOnboarded) {
    return "/portal/user?page=onboarding"
  }

  switch (role) {
    case "superadmin":
      return "/portal/superadmin"
    case "admin":
      return "/portal/admin"
    case "department_admin":
      return "/portal/admin"
    case "coordinator":
      return "/portal/coordinator"
    case "student_user":
    default:
      return "/portal/user"
  }
}

// Helper to get base URL from environment variables or request
function getBaseUrl(requestUrl: string, request?: NextRequest): string {
  // Priority 1: Explicitly set GOOGLE_REDIRECT_URI
  if (process.env.GOOGLE_REDIRECT_URI) {
    const redirectUri = new URL(process.env.GOOGLE_REDIRECT_URI)
    const baseUrl = `${redirectUri.protocol}//${redirectUri.host}`
    console.log("🔗 Callback using base URL from GOOGLE_REDIRECT_URI:", baseUrl)
    return baseUrl
  }
  
  // Priority 2: NEXT_PUBLIC_APP_URL
  if (process.env.NEXT_PUBLIC_APP_URL) {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL.startsWith('http')
      ? process.env.NEXT_PUBLIC_APP_URL
      : `https://${process.env.NEXT_PUBLIC_APP_URL}`
    console.log("🔗 Callback using base URL from NEXT_PUBLIC_APP_URL:", baseUrl)
    return baseUrl
  }
  
  // Priority 3: RENDER_EXTERNAL_URL
  if (process.env.RENDER_EXTERNAL_URL) {
    const baseUrl = process.env.RENDER_EXTERNAL_URL.startsWith('http')
      ? process.env.RENDER_EXTERNAL_URL
      : `https://${process.env.RENDER_EXTERNAL_URL}`
    console.log("🔗 Callback using base URL from RENDER_EXTERNAL_URL:", baseUrl)
    return baseUrl
  }
  
  // Priority 4: Check forwarded headers (for proxies)
  if (request) {
    const forwardedHost = request.headers.get("x-forwarded-host")
    const forwardedProto = request.headers.get("x-forwarded-proto") || "https"
    if (forwardedHost) {
      const baseUrl = `${forwardedProto}://${forwardedHost}`
      console.log("🔗 Callback using base URL from forwarded headers:", baseUrl)
      return baseUrl
    }
  }
  
  // Priority 5: Fallback to request URL
  const url = new URL(requestUrl)
  const baseUrl = `${url.protocol}//${url.host}`
  console.log("⚠️ Callback using base URL from request (fallback):", baseUrl)
  console.log("⚠️ To use production URL, set GOOGLE_REDIRECT_URI environment variable")
  return baseUrl
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get("code")
    const state = searchParams.get("state")
    const error = searchParams.get("error")

    // Log environment for debugging
    console.log("🔍 Callback Environment Check:")
    console.log("  - GOOGLE_REDIRECT_URI:", process.env.GOOGLE_REDIRECT_URI || "(not set)")
    console.log("  - NEXT_PUBLIC_APP_URL:", process.env.NEXT_PUBLIC_APP_URL || "(not set)")
    console.log("  - RENDER_EXTERNAL_URL:", process.env.RENDER_EXTERNAL_URL || "(not set)")
    console.log("  - Request URL:", request.url)
    console.log("  - Request Host:", request.headers.get("host") || "(not set)")
    console.log("  - X-Forwarded-Host:", request.headers.get("x-forwarded-host") || "(not set)")

    const baseUrl = getBaseUrl(request.url, request)
    console.log("  - Selected Base URL:", baseUrl)

    // Handle OAuth errors
    if (error) {
      console.error("Google OAuth error:", error)
      return NextResponse.redirect(
        new URL(`/public/auth/login?error=${encodeURIComponent(error)}`, baseUrl)
      )
    }

    // Check for authorization code
    if (!code) {
      return NextResponse.redirect(
        new URL("/public/auth/login?error=missing_code", baseUrl)
      )
    }

    // We'll calculate redirect based on user role after fetching/creating user

    // Exchange code for user info
    const googleUser = await getGoogleUserFromCode(code)

    // Check if user already exists
    let user = await prisma.user.findUnique({
      where: { googleId: googleUser.googleId },
    })

    if (!user) {
      // Create new user
      user = await prisma.user.create({
        data: {
          googleId: googleUser.googleId,
          email: googleUser.email,
          displayName: googleUser.name,
          photoURL: googleUser.picture,
          isOnboarded: false,
        },
      })
    } else {
      // Update user info if needed
      const needsUpdate =
        (googleUser.name && user.displayName !== googleUser.name) ||
        (googleUser.picture && user.photoURL !== googleUser.picture)

      if (needsUpdate) {
        user = await prisma.user.update({
          where: { googleId: googleUser.googleId },
          data: {
            displayName: googleUser.name || user.displayName,
            photoURL: googleUser.picture || user.photoURL,
          },
        })
      }
    }

    // Store user data in session/cookie or pass via URL
    // For now, we'll use a callback page that reads from URL params
    const userData = {
      googleId: user.googleId,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
    }

    // Calculate redirect URL based on user role
    const redirectTo = getPortalUrl(user.role, user.isOnboarded)

    // Redirect to callback page with user data
    const callbackUrl = new URL("/public/auth/callback", baseUrl)
    callbackUrl.searchParams.set("user", Buffer.from(JSON.stringify(userData)).toString("base64"))
    callbackUrl.searchParams.set("userData", Buffer.from(JSON.stringify(user)).toString("base64"))
    callbackUrl.searchParams.set("redirect", redirectTo)

    return NextResponse.redirect(callbackUrl.toString())
  } catch (error: any) {
    console.error("Error in Google OAuth callback:", error)
    const baseUrl = getBaseUrl(request.url, request)
    return NextResponse.redirect(
      new URL(`/public/auth/login?error=${encodeURIComponent(error.message || "Authentication failed")}`, baseUrl)
    )
  }
}

