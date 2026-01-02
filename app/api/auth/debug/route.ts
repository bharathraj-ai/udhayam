import { NextRequest, NextResponse } from "next/server"

/**
 * Debug endpoint to check OAuth redirect URI configuration
 * This helps verify what redirect URI is being used
 */
export async function GET(request: NextRequest) {
  const debugInfo = {
    environment: process.env.NODE_ENV,
    redirectUri: getRedirectURI(),
    envVars: {
      GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI || "(not set)",
      RENDER_EXTERNAL_URL: process.env.RENDER_EXTERNAL_URL || "(not set)",
      VERCEL_URL: process.env.VERCEL_URL || "(not set)",
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || "(not set)",
      PORT: process.env.PORT || "(not set)",
    },
    expectedRedirectUri: "https://kitudhayamtest.onrender.com/api/auth/google/callback",
    match: false,
  }

  // Helper function to get redirect URI (same logic as lib/auth.ts)
  function getRedirectURI(): string {
    const explicitRedirect = process.env.GOOGLE_REDIRECT_URI?.trim()
    if (explicitRedirect) {
      return explicitRedirect
    }
    
    if (process.env.RENDER_EXTERNAL_URL) {
      const url = process.env.RENDER_EXTERNAL_URL.startsWith('http') 
        ? process.env.RENDER_EXTERNAL_URL 
        : `https://${process.env.RENDER_EXTERNAL_URL}`
      return `${url}/api/auth/google/callback`
    }
    
    if (process.env.VERCEL_URL) {
      return `https://${process.env.VERCEL_URL}/api/auth/google/callback`
    }
    
    if (process.env.NEXT_PUBLIC_APP_URL) {
      try {
        const appUrl = new URL(process.env.NEXT_PUBLIC_APP_URL)
        return `${appUrl.origin}/api/auth/google/callback`
      } catch {
        const url = process.env.NEXT_PUBLIC_APP_URL.startsWith('http')
          ? process.env.NEXT_PUBLIC_APP_URL
          : `https://${process.env.NEXT_PUBLIC_APP_URL}`
        return `${url}/api/auth/google/callback`
      }
    }
    
    const port = process.env.PORT || "3000"
    return `http://localhost:${port}/api/auth/google/callback`
  }

  // Check if redirect URI matches expected
  debugInfo.match = 
    debugInfo.redirectUri.toLowerCase() === debugInfo.expectedRedirectUri.toLowerCase()

  return NextResponse.json(debugInfo, { status: 200 })
}

