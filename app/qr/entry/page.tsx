"use client"

/**
 * Entry QR Page
 * Shows user's fixed entry QR code for gate access
 */

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { AlertCircle, CheckCircle2, QrCode } from "lucide-react"

interface EntryQRResponse {
  exists: boolean
  qrPayload?: string
  qrImage?: string
}

export default function EntryQRPage() {
  const { user, userData, loading: authLoading } = useAuth()
  const router = useRouter()
  const [qrData, setQrData] = useState<EntryQRResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (authLoading) return

    if (!user || !userData) {
      router.push("/public/auth/login")
      return
    }

    fetchOrGenerateQR()
  }, [user, userData, authLoading, router])

  const fetchOrGenerateQR = async () => {
    try {
      setLoading(true)
      setError(null)

      const accessToken = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
      const googleId = typeof window !== "undefined" ? (localStorage.getItem("user") && JSON.parse(localStorage.getItem("user") as string)?.googleId) : null

      // For Google OAuth users, pass identifier as query param since they may not have JWT tokens
      let url = "/api/qr/entry"
      if (!accessToken && userData?.id) {
        url += `?userId=${userData.id}`
      } else if (!accessToken && googleId) {
        url += `?googleId=${encodeURIComponent(googleId)}`
      }

      // Check if QR exists
      const response = await fetch(url, {
        credentials: "include",
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch QR code (${response.status})`)
      }

      const data: EntryQRResponse = await response.json()

      if (data.exists) {
        setQrData(data)
      } else {
        // Generate QR
        await generateQR()
      }
    } catch (err: any) {
      console.error("Error fetching QR:", err)
      setError(err.message || "Failed to load QR code")
    } finally {
      setLoading(false)
    }
  }

  const generateQR = async () => {
    try {
      const accessToken = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
      const googleId = typeof window !== "undefined" ? (localStorage.getItem("user") && JSON.parse(localStorage.getItem("user") as string)?.googleId) : null

      // For Google OAuth users, pass identifier as query param
      let url = "/api/qr/entry/generate"
      if (!accessToken && userData?.id) {
        url += `?userId=${userData.id}`
      } else if (!accessToken && googleId) {
        url += `?googleId=${encodeURIComponent(googleId)}`
      }

      const response = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      })

      if (!response.ok) {
        throw new Error(`Failed to generate QR code (${response.status})`)
      }

      const data = await response.json()
      setQrData({
        exists: true,
        qrPayload: data.qrPayload,
        qrImage: data.qrImage,
      })
    } catch (err: any) {
      console.error("Error generating QR:", err)
      setError(err.message || "Failed to generate QR code")
    }
  }

  if (authLoading || loading) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchOrGenerateQR} className="mt-4">
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2 text-[#c9a227] tracking-wide">Entry Pass</h1>
        <p className="text-[#8b7355]">Your personal QR code for fest entry</p>
      </div>

      {/* QR Code Card */}
      <Card className="mb-6 backdrop-blur-md bg-[rgba(13,19,33,0.7)] border border-[rgba(201,162,39,0.2)]">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-2 text-[#c9a227]">
            <QrCode className="h-8 w-8 mr-2" />
            <CardTitle className="text-2xl">Gate Pass QR</CardTitle>
          </div>
          <CardDescription className="text-[#8b7355]">
            Show this QR code at the college gate for entry
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-4">
          {qrData?.qrImage && (
            <div className="bg-white p-4 rounded-lg shadow-lg">
              <img
                src={qrData.qrImage}
                alt="Entry QR Code"
                className="w-64 h-64"
              />
            </div>
          )}

          <Badge variant="default" className="text-lg py-2 px-4 bg-green-600 hover:bg-green-700 text-white border-none">
            <CheckCircle2 className="h-4 w-4 mr-2" />
            Valid Entry Pass
          </Badge>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              This QR code is unique to you. Do not share it with others.
              Keep it safe for entry verification at the gate.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}
