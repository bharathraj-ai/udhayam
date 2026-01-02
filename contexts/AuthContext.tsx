"use client"

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react"

interface GoogleUser {
  googleId: string
  email: string
  displayName?: string
  photoURL?: string
}

interface JWTUser {
  id: number
  email: string
  displayName?: string
  photoURL?: string
}

interface UserData {
  id: number
  googleId?: string | null
  email: string
  displayName?: string | null
  photoURL?: string | null
  role: string
  isOnboarded: boolean
  fullName?: string | null
  collegeCode?: string | null
  collegeName?: string | null
  department?: string | null
  year?: string | null
  mobile?: string | null
}

interface AuthContextType {
  user: GoogleUser | JWTUser | null
  userData: UserData | null
  loading: boolean
  authMethod: "google" | "jwt" | null
  signInWithGoogle: (redirectTo?: string) => Promise<void>
  signInWithJWT: (email: string, password: string) => Promise<void>
  registerWithJWT: (email: string, password: string, fullName?: string, displayName?: string) => Promise<void>
  logout: () => Promise<void>
  refreshUserData: () => Promise<void>
  refreshToken: () => Promise<string | null>
  setUserFromCallback?: (user: GoogleUser, userData: UserData) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<GoogleUser | JWTUser | null>(null)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [authMethod, setAuthMethod] = useState<"google" | "jwt" | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)

  const fetchUserData = useCallback(async (identifier: string | number, method: "google" | "jwt") => {
    try {
      if (method === "google") {
        const response = await fetch(`/api/users/${identifier}`)
        if (response.ok) {
          const data = await response.json()
          setUserData(data)
        } else if (response.status === 404) {
          setUserData(null)
        }
      } else if (method === "jwt") {
        if (!accessToken) return
        
        const response = await fetch("/api/auth/verify", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })
        if (response.ok) {
          const data = await response.json()
          setUserData(data.userData)
        }
      }
    } catch (error) {
      console.error("Error fetching user data:", error)
    }
  }, [accessToken])

  const refreshToken = useCallback(async (): Promise<string | null> => {
    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        const newAccessToken = data.accessToken
        setAccessToken(newAccessToken)
        localStorage.setItem("accessToken", newAccessToken)
        return newAccessToken
      }
      return null
    } catch (error) {
      console.error("Error refreshing token:", error)
      return null
    }
  }, [])

  const checkAuthState = useCallback(async () => {
    try {
      // Check for Google auth
      const storedUser = localStorage.getItem("user")
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser)
        if (parsedUser.googleId) {
          setUser(parsedUser)
          setAuthMethod("google")
          await fetchUserData(parsedUser.googleId, "google")
          setLoading(false)
          return
        }
      }

      // Check for JWT auth
      const storedToken = localStorage.getItem("accessToken")
      if (storedToken) {
        setAccessToken(storedToken)
        // Verify token and get user data
        const response = await fetch("/api/auth/verify", {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setUser({
            id: data.user.id,
            email: data.user.email,
            displayName: data.user.displayName,
            photoURL: data.user.photoURL,
          })
          setUserData(data.userData)
          setAuthMethod("jwt")
        } else if (response.status === 401) {
          // Token expired, try to refresh
          const newToken = await refreshToken()
          if (newToken) {
            const retryResponse = await fetch("/api/auth/verify", {
              headers: {
                Authorization: `Bearer ${newToken}`,
              },
            })
            if (retryResponse.ok) {
              const retryData = await retryResponse.json()
              setUser({
                id: retryData.user.id,
                email: retryData.user.email,
                displayName: retryData.user.displayName,
                photoURL: retryData.user.photoURL,
              })
              setUserData(retryData.userData)
              setAuthMethod("jwt")
            } else {
              // Refresh failed, clear auth
              localStorage.removeItem("accessToken")
              setAccessToken(null)
              setUser(null)
              setUserData(null)
              setAuthMethod(null)
            }
          } else {
            // Refresh failed, clear auth
            localStorage.removeItem("accessToken")
            setAccessToken(null)
            setUser(null)
            setUserData(null)
            setAuthMethod(null)
          }
        } else {
          localStorage.removeItem("accessToken")
          setAccessToken(null)
          setUser(null)
          setUserData(null)
          setAuthMethod(null)
        }
      }
    } catch (error) {
      console.error("Error checking auth state:", error)
      localStorage.removeItem("user")
      localStorage.removeItem("accessToken")
      setAccessToken(null)
    } finally {
      setLoading(false)
    }
  }, [fetchUserData, refreshToken])

  // Check for existing session on mount
  useEffect(() => {
    checkAuthState()
  }, [checkAuthState])

  const refreshUserData = useCallback(async () => {
    if (authMethod === "google" && user && "googleId" in user) {
      await fetchUserData(user.googleId, "google")
    } else if (authMethod === "jwt" && accessToken && user && "id" in user) {
      await fetchUserData(user.id, "jwt")
    }
  }, [user, authMethod, accessToken, fetchUserData])

  const signInWithGoogle = async (redirectTo: string = "/portal/user") => {
    try {
      const authUrl = `/api/auth/google?redirect=${encodeURIComponent(redirectTo)}`
      window.location.href = authUrl
    } catch (error: any) {
      console.error("Error signing in with Google:", error)
      throw new Error(error.message || "Failed to sign in with Google")
    }
  }

  const signInWithJWT = async (email: string, password: string) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Login failed")
      }

      const data = await response.json()
      
      // Store access token
      setAccessToken(data.accessToken)
      localStorage.setItem("accessToken", data.accessToken)

      // Set user and userData
      setUser(data.user)
      setUserData(data.userData)
      setAuthMethod("jwt")
    } catch (error: any) {
      console.error("JWT login error:", error)
      throw error
    }
  }

  const registerWithJWT = async (
    email: string,
    password: string,
    fullName?: string,
    displayName?: string
  ) => {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password, fullName, displayName }),
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        const message =
          error.error ||
          error.message ||
          (response.status === 409 ? "User with this email already exists" : "Registration failed")
        const err = new Error(message) as Error & { code?: number }
        err.code = response.status
        throw err
      }

      const data = await response.json()

      // Store access token
      setAccessToken(data.accessToken)
      localStorage.setItem("accessToken", data.accessToken)

      // Set user and userData
      setUser(data.user)
      setUserData(data.userData)
      setAuthMethod("jwt")
    } catch (error: any) {
      console.error("JWT registration error:", error)
      throw error
    }
  }

  const setUserFromCallback = useCallback((user: GoogleUser, userData: UserData) => {
    setUser(user)
    setUserData(userData)
    setAuthMethod("google")
  }, [])

  const logout = async () => {
    try {
      setUser(null)
      setUserData(null)
      setAccessToken(null)
      setAuthMethod(null)
      localStorage.removeItem("user")
      localStorage.removeItem("accessToken")
      
      // Clear refresh token cookie
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      })
    } catch (error) {
      console.error("Error signing out:", error)
      throw error
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        userData,
        loading,
        authMethod,
        signInWithGoogle,
        signInWithJWT,
        registerWithJWT,
        logout,
        refreshUserData,
        refreshToken,
        setUserFromCallback,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
