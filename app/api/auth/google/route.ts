import { NextRequest, NextResponse } from "next/server"
import { getGoogleAuthUrl, verifyGoogleToken } from "@/lib/auth"
import prisma from "@/lib/prisma"

// GET: Initiate OAuth redirect flow
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const redirectTo = searchParams.get("redirect") || "/portal/user"
    
    // Generate state parameter to include redirect destination
    const state = Buffer.from(JSON.stringify({ redirectTo })).toString("base64")
    
    // Get Google OAuth URL
    const authUrl = getGoogleAuthUrl(state)
    
    // Redirect to Google OAuth consent page
    return NextResponse.redirect(authUrl)
  } catch (error: any) {
    console.error("Error initiating Google OAuth:", error)
    return NextResponse.redirect(
      new URL(`/public/auth/login?error=${encodeURIComponent(error.message || "Authentication failed")}`, request.url)
    )
  }
}

// POST: Handle ID token verification (kept for backward compatibility if needed)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { idToken } = body

    if (!idToken) {
      return NextResponse.json(
        { error: "Missing ID token" },
        { status: 400 }
      )
    }

    // Verify the Google ID token
    const googleUser = await verifyGoogleToken(idToken)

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

    return NextResponse.json({
      user: {
        googleId: user.googleId,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
      },
      userData: user,
    })
  } catch (error: any) {
    console.error("Error authenticating with Google:", error)
    return NextResponse.json(
      { error: error.message || "Authentication failed" },
      { status: 401 }
    )
  }
}
