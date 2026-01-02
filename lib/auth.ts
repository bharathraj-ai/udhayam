import { OAuth2Client } from "google-auth-library"

// Helper function to get the redirect URI
function getRedirectURI(): string {
  // If explicitly set, use it (trim whitespace)
  const explicitRedirect = process.env.GOOGLE_REDIRECT_URI?.trim()
  if (explicitRedirect) {
    console.log("🔗 Using GOOGLE_REDIRECT_URI:", explicitRedirect)
    return explicitRedirect
  }
  
  // Check for production URLs from various hosting platforms
  // Render.com provides RENDER_EXTERNAL_URL
  if (process.env.RENDER_EXTERNAL_URL) {
    const url = process.env.RENDER_EXTERNAL_URL.startsWith('http') 
      ? process.env.RENDER_EXTERNAL_URL 
      : `https://${process.env.RENDER_EXTERNAL_URL}`
    const redirectUri = `${url}/api/auth/google/callback`
    console.log("🔗 Using RENDER_EXTERNAL_URL:", redirectUri)
    return redirectUri
  }
  
  // Vercel provides VERCEL_URL
  if (process.env.VERCEL_URL) {
    const redirectUri = `https://${process.env.VERCEL_URL}/api/auth/google/callback`
    console.log("🔗 Using VERCEL_URL:", redirectUri)
    return redirectUri
  }
  
  // Use NEXT_PUBLIC_APP_URL if set
  if (process.env.NEXT_PUBLIC_APP_URL) {
    try {
      const appUrl = new URL(process.env.NEXT_PUBLIC_APP_URL)
      const redirectUri = `${appUrl.origin}/api/auth/google/callback`
      console.log("🔗 Using NEXT_PUBLIC_APP_URL:", redirectUri)
      return redirectUri
    } catch {
      // If NEXT_PUBLIC_APP_URL is not a valid URL, treat it as hostname
      const url = process.env.NEXT_PUBLIC_APP_URL.startsWith('http')
        ? process.env.NEXT_PUBLIC_APP_URL
        : `https://${process.env.NEXT_PUBLIC_APP_URL}`
      const redirectUri = `${url}/api/auth/google/callback`
      console.log("🔗 Using NEXT_PUBLIC_APP_URL (parsed):", redirectUri)
      return redirectUri
    }
  }
  
  // Check if we're in production (but no URL set) - use HTTPS
  const isProduction = process.env.NODE_ENV === "production"
  if (isProduction) {
    // In production without explicit URL, this shouldn't happen, but log a warning
    console.warn("⚠️  Production environment detected but no production URL found. Please set GOOGLE_REDIRECT_URI or NEXT_PUBLIC_APP_URL")
  }
  
  // Development: use localhost with PORT from environment
  const port = process.env.PORT || "3000"
  const redirectUri = `http://localhost:${port}/api/auth/google/callback`
  console.log("🔗 Using default localhost:", redirectUri)
  return redirectUri
}

// Function to get or create OAuth client (creates fresh instance to ensure latest env vars)
function getOAuthClient(): OAuth2Client {
  const redirectURI = getRedirectURI()
  
  // Log environment variables for debugging (in production, this helps troubleshoot)
  if (process.env.NODE_ENV === "production") {
    console.log("🔍 OAuth Configuration Debug:")
    console.log("  - GOOGLE_REDIRECT_URI:", process.env.GOOGLE_REDIRECT_URI || "(not set)")
    console.log("  - RENDER_EXTERNAL_URL:", process.env.RENDER_EXTERNAL_URL || "(not set)")
    console.log("  - VERCEL_URL:", process.env.VERCEL_URL || "(not set)")
    console.log("  - NEXT_PUBLIC_APP_URL:", process.env.NEXT_PUBLIC_APP_URL || "(not set)")
    console.log("  - PORT:", process.env.PORT || "(not set)")
    console.log("  - Selected Redirect URI:", redirectURI)
  }
  
  // Create a new client instance to ensure we use the latest environment variables
  return new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectURI
  )
}

export interface GoogleUserInfo {
  googleId: string
  email: string
  name?: string
  picture?: string
}

/**
 * Get Google OAuth authorization URL for redirect flow
 */
export function getGoogleAuthUrl(state?: string): string {
  // Get fresh client to ensure latest redirect URI
  const oauthClient = getOAuthClient()
  
  const scopes = [
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
    "openid",
  ]

  return oauthClient.generateAuthUrl({
    access_type: "offline",
    scope: scopes,
    prompt: "consent",
    state: state || undefined,
  })
}

/**
 * Exchange authorization code for tokens and get user info
 */
export async function getGoogleUserFromCode(code: string): Promise<GoogleUserInfo> {
  try {
    // Get fresh client to ensure latest redirect URI
    const oauthClient = getOAuthClient()
    
    const { tokens } = await oauthClient.getToken(code)
    
    if (!tokens.id_token) {
      throw new Error("No ID token received")
    }

    // Set credentials for the client
    oauthClient.setCredentials(tokens)

    // Verify and decode the ID token
    const ticket = await oauthClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    })

    const payload = ticket.getPayload()
    if (!payload) {
      throw new Error("Invalid token payload")
    }

    return {
      googleId: payload.sub,
      email: payload.email!,
      name: payload.name,
      picture: payload.picture,
    }
  } catch (error: any) {
    console.error("Error getting user from code:", error)
    // Provide more detailed error information
    if (error.message?.includes("redirect_uri_mismatch")) {
      const redirectURI = getRedirectURI()
      throw new Error(
        `Redirect URI mismatch. The redirect URI "${redirectURI}" must be added to Google Cloud Console > Credentials > OAuth 2.0 Client > Authorized redirect URIs`
      )
    }
    if (error.message?.includes("invalid_grant")) {
      throw new Error("Invalid authorization code. The code may have expired or already been used.")
    }
    throw new Error(`Failed to authenticate with Google: ${error.message || "Unknown error"}`)
  }
}

/**
 * Verify Google ID token and return user information
 */
export async function verifyGoogleToken(idToken: string): Promise<GoogleUserInfo> {
  try {
    // Get fresh client to ensure latest configuration
    const oauthClient = getOAuthClient()
    
    const ticket = await oauthClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    })

    const payload = ticket.getPayload()
    if (!payload) {
      throw new Error("Invalid token payload")
    }

    return {
      googleId: payload.sub,
      email: payload.email!,
      name: payload.name,
      picture: payload.picture,
    }
  } catch (error) {
    console.error("Error verifying Google token:", error)
    throw new Error("Invalid Google token")
  }
}

