"use client"

/**
 * Band QR Assignment Page
 * Used at gate to assign bands to users
 * 
 * Flow:
 * 1. Scan Band QR
 * 2. Verify band is unassigned
 * 3. Scan Entry QR (or manually select user)
 * 4. Assign band to user
 * 5. Show success
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { AlertCircle, CheckCircle2, QrCode, User, Scan } from "lucide-react"
import QRScanner from "@/components/qr/QRScanner"

type AssignmentStep = "scan-band" | "band-verified" | "scan-entry" | "complete" | "error"

interface BandInfo {
  qrId: string
  status: string
  templateId: string
}

interface UserInfo {
  id: number
  email: string
  fullName: string | null
  collegeName: string | null
  department: string | null
  year: string | null
}

export default function BandAssignPage() {
  const [step, setStep] = useState<AssignmentStep>("scan-band")
  const [bandInfo, setBandInfo] = useState<BandInfo | null>(null)
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [manualUserId, setManualUserId] = useState<string>("")

  const handleBandScan = async (data: string) => {
    try {
      setLoading(true)
      setError(null)

      // Parse scanned data
      const payload = JSON.parse(data)
      
      if (payload.type !== "band") {
        throw new Error("Not a band QR code")
      }

      const qrId = payload.qrId

      // Verify band
      const accessToken = localStorage.getItem("accessToken")
      const response = await fetch("/api/qr/band/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ qrId }),
      })

      if (!response.ok) {
        throw new Error("Failed to verify band")
      }

      const result = await response.json()

      if (!result.valid) {
        throw new Error(result.message || "Invalid band QR")
      }

      if (result.assigned) {
        throw new Error(`Band already assigned to ${result.user?.fullName || result.user?.email}`)
      }

      setBandInfo(result.band)
      setStep("band-verified")
    } catch (err: any) {
      console.error("Error scanning band:", err)
      setError(err.message || "Failed to scan band QR")
      setStep("error")
    } finally {
      setLoading(false)
    }
  }

  const handleEntryScan = async (data: string) => {
    try {
      setLoading(true)
      setError(null)

      // Parse scanned data
      const payload = JSON.parse(data)

      if (payload.type !== "entry") {
        throw new Error("Not an entry QR code")
      }

      // Verify entry QR
      const accessToken = localStorage.getItem("accessToken")
      const response = await fetch("/api/qr/entry/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ qrPayload: data }),
      })

      if (!response.ok) {
        throw new Error("Failed to verify entry QR")
      }

      const result = await response.json()

      if (result.status !== "ok") {
        throw new Error(result.message || "Invalid entry QR")
      }

      setUserInfo(result.user)
      
      // Proceed to assign
      await assignBand(result.user.id)
    } catch (err: any) {
      console.error("Error scanning entry:", err)
      setError(err.message || "Failed to scan entry QR")
      setStep("error")
    } finally {
      setLoading(false)
    }
  }

  const handleManualAssign = async () => {
    try {
      const userId = parseInt(manualUserId)
      if (isNaN(userId)) {
        setError("Invalid user ID")
        return
      }

      await assignBand(userId)
    } catch (err: any) {
      console.error("Error in manual assign:", err)
      setError(err.message || "Failed to assign band")
      setStep("error")
    }
  }

  const assignBand = async (userId: number) => {
    try {
      setLoading(true)
      setError(null)

      if (!bandInfo) {
        throw new Error("Band information not available")
      }

      const accessToken = localStorage.getItem("accessToken")
      const response = await fetch("/api/qr/band/assign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          qrId: bandInfo.qrId,
          userId,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || errorData.error || "Failed to assign band")
      }

      // Fetch user info if we don't have it yet
      if (!userInfo) {
        // In a real implementation, you'd fetch user info from API
        setUserInfo({
          id: userId,
          email: "User",
          fullName: `User ${userId}`,
          collegeName: null,
          department: null,
          year: null,
        })
      }

      setStep("complete")
    } catch (err: any) {
      console.error("Error assigning band:", err)
      setError(err.message || "Failed to assign band")
      setStep("error")
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setStep("scan-band")
    setBandInfo(null)
    setUserInfo(null)
    setError(null)
    setManualUserId("")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto py-4 sm:py-6 px-3 sm:px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-4xl font-bold mb-2 sm:mb-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Band Assignment
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground px-2">Gate staff workflow for assigning wristbands</p>
        </div>

        {/* Step Indicator */}
        <div className="mb-6 sm:mb-8 flex items-center justify-center gap-2 sm:gap-4 px-2">
          <div className="flex items-center gap-1 sm:gap-2">
            <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold ${
              step === "scan-band" ? "bg-blue-600 text-white" : 
              step === "band-verified" || step === "scan-entry" || step === "complete" ? "bg-green-600 text-white" : 
              "bg-gray-200 text-gray-600"
            }`}>
              1
            </div>
            <Badge variant={step === "scan-band" ? "default" : step === "band-verified" || step === "scan-entry" || step === "complete" ? "secondary" : "outline"} className="text-xs sm:text-sm">
              <span className="hidden sm:inline">Scan </span>Band
            </Badge>
          </div>
          <div className={`w-4 sm:w-8 h-1 ${step === "band-verified" || step === "scan-entry" || step === "complete" ? "bg-green-600" : "bg-gray-300"}`} />
          <div className="flex items-center gap-1 sm:gap-2">
            <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold ${
              step === "scan-entry" ? "bg-blue-600 text-white" : 
              step === "complete" ? "bg-green-600 text-white" : 
              "bg-gray-200 text-gray-600"
            }`}>
              2
            </div>
            <Badge variant={step === "scan-entry" ? "default" : step === "complete" ? "secondary" : "outline"} className="text-xs sm:text-sm">
              <span className="hidden sm:inline">Scan </span>Entry
            </Badge>
          </div>
          <div className={`w-4 sm:w-8 h-1 ${step === "complete" ? "bg-green-600" : "bg-gray-300"}`} />
          <div className="flex items-center gap-1 sm:gap-2">
            <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold ${
              step === "complete" ? "bg-green-600 text-white" : "bg-gray-200 text-gray-600"
            }`}>
              3
            </div>
            <Badge variant={step === "complete" ? "default" : "outline"} className="text-xs sm:text-sm">Complete</Badge>
          </div>
        </div>

        {/* Error State */}
        {step === "error" && error && (
          <Alert variant="destructive" className="mb-8 border-2 shadow-lg">
            <AlertCircle className="h-5 w-5" />
            <AlertTitle className="text-lg font-semibold">Assignment Error</AlertTitle>
            <AlertDescription className="text-base mt-2">{error}</AlertDescription>
          </Alert>
        )}

        {/* Step 1: Scan Band */}
        {step === "scan-band" && (
          <div className="space-y-4 mx-2 sm:mx-0">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl font-bold mb-2 flex items-center justify-center">
                <Scan className="h-5 w-5 sm:h-6 sm:w-6 mr-2 text-blue-600" />
                <span className="hidden sm:inline">Step 1: </span>Scan Band QR
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">Scan the wristband QR code to begin assignment</p>
            </div>
            <QRScanner onScan={handleBandScan} />
          </div>
        )}

        {/* Step 2: Band Verified, Scan Entry */}
        {step === "band-verified" && bandInfo && (
          <div className="space-y-4 sm:space-y-6 mx-2 sm:mx-0">
            <Alert className="border-green-200 bg-green-50 dark:bg-green-950/20 shadow-md">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <AlertTitle className="text-green-800 dark:text-green-200 font-semibold text-base sm:text-lg">Band Verified Successfully!</AlertTitle>
              <AlertDescription className="text-green-700 dark:text-green-300 text-sm sm:text-base">
                Band ID: <span className="font-mono font-bold bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-xs sm:text-sm">{bandInfo.qrId}</span> is ready to be assigned
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <div className="text-center">
                <h2 className="text-xl sm:text-2xl font-bold mb-2 flex items-center justify-center">
                  <QrCode className="h-5 w-5 sm:h-6 sm:w-6 mr-2 text-purple-600" />
                  <span className="hidden sm:inline">Step 2: </span>Scan Entry QR
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground">Scan the user's entry QR code to link this band</p>
              </div>
              <div className="space-y-4 sm:space-y-6">
                <QRScanner onScan={handleEntryScan} />
                <p className="text-center text-xs sm:text-sm text-muted-foreground">
                  After scanning the user's entry QR, the band will be linked automatically.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Complete */}
        {step === "complete" && bandInfo && userInfo && (
          <Card className="border-2 border-green-200 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 mx-2 sm:mx-0">
            <CardHeader className="text-center pb-4 sm:pb-6">
              <CardTitle className="flex items-center justify-center text-2xl sm:text-3xl font-bold text-green-600">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mr-3 sm:mr-4">
                  <CheckCircle2 className="h-6 w-6 sm:h-7 sm:w-7 text-green-600" />
                </div>
                Assignment Complete!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-3 sm:px-6">
              <Alert className="border-green-300 bg-green-100 dark:bg-green-900/30">
                <AlertDescription className="text-green-800 dark:text-green-200 text-base sm:text-lg text-center">
                  Band <span className="font-mono font-bold bg-green-200 dark:bg-green-800 px-2 py-1 rounded text-sm sm:text-base">{bandInfo.qrId}</span> has been successfully assigned to{" "}
                  <span className="font-bold">{userInfo.fullName || userInfo.email}</span>
                </AlertDescription>
              </Alert>

              <div className="bg-white/70 dark:bg-slate-800/70 p-4 sm:p-6 rounded-xl border shadow-sm space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Band ID</span>
                    <p className="font-mono font-bold text-base sm:text-lg bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded break-all">{bandInfo.qrId}</p>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Assigned to</span>
                    <p className="font-semibold text-base sm:text-lg break-words">{userInfo.fullName || userInfo.email}</p>
                  </div>
                </div>
                
                {(userInfo.collegeName || userInfo.department) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-3 border-t">
                    {userInfo.collegeName && (
                      <div className="space-y-2">
                        <span className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">College</span>
                        <p className="text-sm sm:text-base break-words">{userInfo.collegeName}</p>
                      </div>
                    )}
                    {userInfo.department && (
                      <div className="space-y-2">
                        <span className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Department</span>
                        <p className="text-sm sm:text-base">{userInfo.department}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Button onClick={handleReset} className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold" size="lg">
                <Scan className="h-5 w-5 mr-2" />
                Assign Another Band
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Reset button for error state */}
        {step === "error" && (
          <div className="text-center px-2 sm:px-0">
            <Button onClick={handleReset} className="w-full max-w-md h-12 sm:h-14 text-base sm:text-lg font-semibold" size="lg">
              <Scan className="h-5 w-5 mr-2" />
              Try Again
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}


