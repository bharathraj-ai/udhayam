"use client"

/**
 * Gate QR Verification + Band Assignment Flow
 * Seamless workflow for volunteers at the gate
 */

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle2, XCircle, User, Building2, QrCode, Mail, Loader2, Ticket, Ban } from "lucide-react"
import QRScanner from "@/components/qr/QRScanner"

interface UserDetails {
  id: number
  email: string
  fullName: string | null
  collegeName: string | null
  department: string | null
  year: string | null
}

interface VerificationData {
  user: UserDetails
  bandAssigned: boolean
  bandId: string | null
  bandAssignedAt: Date | null
  registrationsCount: number
}

type WorkflowStep = "scan-gate" | "show-details" | "scan-band" | "success" | "error"

export default function GateVerificationPage() {
  const [step, setStep] = useState<WorkflowStep>("scan-gate")
  const [loading, setLoading] = useState(false)
  const [verificationData, setVerificationData] = useState<VerificationData | null>(null)
  const [scannedBandId, setScannedBandId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Step 1: Scan Gate QR
  const handleGateQRScan = async (data: string) => {
    try {
      setLoading(true)
      setErrorMessage(null)

      const payload = JSON.parse(data)
      
      if (payload.type !== "entry") {
        setErrorMessage("Invalid QR code. Please scan a Gate Pass QR.")
        setStep("error")
        return
      }

      // Verify with backend
      const accessToken = localStorage.getItem("accessToken")
      const response = await fetch("/api/qr/entry/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ qrPayload: data }),
      })

      const result = await response.json()

      if (!response.ok || result.status !== "ok") {
        setErrorMessage(result.message || "Failed to verify Gate QR")
        setStep("error")
        return
      }

      // Store verification data
      setVerificationData({
        user: result.user,
        bandAssigned: result.bandAssigned || false,
        bandId: result.bandId || null,
        bandAssignedAt: result.bandAssignedAt || null,
        registrationsCount: result.registrationsCount || 0,
      })

      setStep("show-details")
    } catch (err: any) {
      console.error("Error scanning gate QR:", err)
      setErrorMessage(err.message || "Invalid QR code format")
      setStep("error")
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Handle Continue to Band Linking
  const handleContinueToBand = () => {
    if (verificationData?.bandAssigned) {
      // Should not reach here due to UI blocking, but safety check
      setErrorMessage(`Band already linked to this user: ${verificationData.bandId}`)
      setStep("error")
      return
    }
    setStep("scan-band")
  }

  // Step 3: Scan Band QR
  const handleBandQRScan = async (data: string) => {
    try {
      setLoading(true)
      setErrorMessage(null)

      const payload = JSON.parse(data)
      
      if (payload.type !== "band") {
        setErrorMessage("Invalid QR code. Please scan a Band QR.")
        setStep("error")
        return
      }

      const bandId = payload.qrId
      setScannedBandId(bandId)

      // Assign band to user
      const accessToken = localStorage.getItem("accessToken")
      const response = await fetch("/api/qr/band/assign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          qrId: bandId,
          userId: verificationData?.user.id,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setErrorMessage(result.message || result.error || "Failed to assign band")
        setStep("error")
        return
      }

      setStep("success")
    } catch (err: any) {
      console.error("Error scanning band QR:", err)
      setErrorMessage(err.message || "Invalid Band QR format")
      setStep("error")
    } finally {
      setLoading(false)
    }
  }

  // Reset to start
  const handleReset = () => {
    setStep("scan-gate")
    setVerificationData(null)
    setScannedBandId(null)
    setErrorMessage(null)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto py-4 sm:py-6 px-3 sm:px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-4xl font-bold mb-2 sm:mb-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Gate Verification
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground px-2">Scan Gate Pass & Assign Band</p>
        </div>

        {/* Loading State */}
        {loading && (
          <Card className="border-2 border-blue-500 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 mx-2 sm:mx-0">
            <CardContent className="py-12 px-6 text-center">
              <div className="flex flex-col items-center space-y-4">
                <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
                <div>
                  <p className="text-lg font-semibold text-blue-900 dark:text-blue-100">Processing...</p>
                  <p className="text-sm text-muted-foreground mt-1">Please wait</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 1: Scan Gate QR */}
        {!loading && step === "scan-gate" && (
          <div className="space-y-4">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl font-bold mb-2 flex items-center justify-center">
                <QrCode className="h-5 w-5 sm:h-6 sm:w-6 mr-2 text-blue-600" />
                Step 1: Scan Gate Pass
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">Scan the student's Gate QR code</p>
            </div>
            <QRScanner onScan={handleGateQRScan} />
          </div>
        )}

        {/* Step 2: Show User Details */}
        {!loading && step === "show-details" && verificationData && (
          <Card className="border-2 border-green-500 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 mx-2 sm:mx-0">
            <CardHeader className="text-center pb-4 sm:pb-6">
              <CardTitle className="flex items-center justify-center text-xl sm:text-2xl font-bold text-green-600">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mr-3 sm:mr-4">
                  <CheckCircle2 className="h-6 w-6 sm:h-7 sm:w-7 text-green-600" />
                </div>
                Gate Pass Verified
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-3 sm:px-6">
              {/* User Details */}
              <div className="bg-white/70 dark:bg-slate-800/70 p-4 sm:p-6 rounded-xl border shadow-sm">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">User Details</h3>
                
                <div className="space-y-3">
                  {/* Name */}
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Name</p>
                      <p className="font-semibold text-base sm:text-lg text-gray-900 dark:text-gray-100 break-words">
                        {verificationData.user.fullName || "Not provided"}
                      </p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                    <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                      <Mail className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Email</p>
                      <p className="font-semibold text-sm sm:text-base text-gray-900 dark:text-gray-100 break-all">
                        {verificationData.user.email}
                      </p>
                    </div>
                  </div>

                  {/* College */}
                  {verificationData.user.collegeName && (
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                      <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                        <Building2 className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-muted-foreground mb-1">College</p>
                        <p className="font-semibold text-sm sm:text-base text-gray-900 dark:text-gray-100 break-words">
                          {verificationData.user.collegeName}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Registrations */}
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                    <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
                      <Ticket className="h-5 w-5 text-orange-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Registered Events</p>
                      <p className="font-semibold text-base sm:text-lg text-gray-900 dark:text-gray-100">
                        {verificationData.registrationsCount} {verificationData.registrationsCount === 1 ? 'Event' : 'Events'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Band Status */}
              {verificationData.bandAssigned ? (
                <Alert className="border-2 border-red-500 bg-red-50 dark:bg-red-950/20">
                  <Ban className="h-5 w-5 text-red-600" />
                  <AlertTitle className="text-red-800 dark:text-red-200 font-bold">Band Already Assigned</AlertTitle>
                  <AlertDescription className="text-red-700 dark:text-red-300 mt-2">
                    <p className="mb-2">This user already has a band assigned:</p>
                    <p className="font-mono font-bold text-lg bg-red-100 dark:bg-red-900 px-3 py-2 rounded inline-block">
                      {verificationData.bandId}
                    </p>
                    <p className="mt-3 text-sm">Cannot assign another band. Each user can only have one band.</p>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert className="border-2 border-blue-500 bg-blue-50 dark:bg-blue-950/20">
                  <CheckCircle2 className="h-5 w-5 text-blue-600" />
                  <AlertTitle className="text-blue-800 dark:text-blue-200 font-bold">Ready for Band Assignment</AlertTitle>
                  <AlertDescription className="text-blue-700 dark:text-blue-300">
                    This user does not have a band assigned yet. Click "Continue → Link Band" to proceed.
                  </AlertDescription>
                </Alert>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={handleReset} 
                  variant="outline"
                  className="flex-1 h-12 text-base font-semibold"
                  size="lg"
                >
                  <XCircle className="h-5 w-5 mr-2" />
                  Cancel
                </Button>
                
                {!verificationData.bandAssigned && (
                  <Button 
                    onClick={handleContinueToBand}
                    className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    size="lg"
                  >
                    <QrCode className="h-5 w-5 mr-2" />
                    Continue → Link Band
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Scan Band QR */}
        {!loading && step === "scan-band" && verificationData && (
          <div className="space-y-4">
            <Alert className="border-2 border-blue-500 bg-blue-50 dark:bg-blue-950/20 mx-2 sm:mx-0">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              <AlertTitle className="text-blue-800 dark:text-blue-200 font-bold">Assigning Band To:</AlertTitle>
              <AlertDescription className="text-blue-700 dark:text-blue-300 mt-2">
                <p className="font-semibold text-lg">{verificationData.user.fullName || verificationData.user.email}</p>
                <p className="text-sm mt-1">{verificationData.user.collegeName}</p>
              </AlertDescription>
            </Alert>

            <div className="text-center">
              <h2 className="text-xl sm:text-2xl font-bold mb-2 flex items-center justify-center">
                <QrCode className="h-5 w-5 sm:h-6 sm:w-6 mr-2 text-purple-600" />
                Step 2: Scan Band QR
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">Scan the Band QR to assign it to this user</p>
            </div>
            <QRScanner onScan={handleBandQRScan} />

            <Button 
              onClick={handleReset} 
              variant="outline"
              className="w-full h-12 text-base font-semibold"
              size="lg"
            >
              <XCircle className="h-5 w-5 mr-2" />
              Cancel
            </Button>
          </div>
        )}

        {/* Success Screen */}
        {!loading && step === "success" && verificationData && scannedBandId && (
          <Card className="border-2 border-green-500 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 mx-2 sm:mx-0">
            <CardHeader className="text-center pb-4 sm:pb-6">
              <CardTitle className="flex items-center justify-center text-2xl sm:text-3xl font-bold text-green-600">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mr-3 sm:mr-4">
                  <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10 text-green-600" />
                </div>
                🎉 Band Successfully Assigned!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-3 sm:px-6">
              <Alert className="border-green-300 bg-green-100 dark:bg-green-900/30">
                <AlertDescription className="text-green-800 dark:text-green-200 text-center">
                  <p className="text-lg font-semibold mb-2">Assignment Complete</p>
                  <p className="text-sm">The band has been successfully linked to the user.</p>
                </AlertDescription>
              </Alert>

              <div className="bg-white/70 dark:bg-slate-800/70 p-4 sm:p-6 rounded-xl border shadow-sm space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">User</p>
                  <p className="font-bold text-lg sm:text-xl text-gray-900 dark:text-gray-100">
                    {verificationData.user.fullName || verificationData.user.email}
                  </p>
                  {verificationData.user.collegeName && (
                    <p className="text-sm text-muted-foreground mt-1">{verificationData.user.collegeName}</p>
                  )}
                </div>

                <div className="border-t pt-4">
                  <p className="text-sm text-muted-foreground mb-1">Band ID</p>
                  <p className="font-mono font-bold text-xl sm:text-2xl text-green-600 bg-green-100 dark:bg-green-900 px-4 py-3 rounded-lg">
                    {scannedBandId}
                  </p>
                </div>

                <div className="border-t pt-4">
                  <p className="text-sm text-muted-foreground mb-1">Time</p>
                  <p className="font-semibold text-base">
                    {new Date().toLocaleString()}
                  </p>
                </div>
              </div>

              <Button 
                onClick={handleReset}
                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                size="lg"
              >
                <QrCode className="h-6 w-6 mr-2" />
                Return to Scanner
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Error Screen */}
        {!loading && step === "error" && (
          <Card className="border-2 border-red-500 shadow-lg bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-950/20 dark:to-pink-950/20 mx-2 sm:mx-0">
            <CardHeader className="text-center pb-4 sm:pb-6">
              <CardTitle className="flex items-center justify-center text-xl sm:text-2xl font-bold text-red-600">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center mr-3 sm:mr-4">
                  <XCircle className="h-6 w-6 sm:h-7 sm:w-7 text-red-600" />
                </div>
                Error
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-3 sm:px-6">
              <Alert variant="destructive" className="border-2">
                <AlertCircle className="h-5 w-5" />
                <AlertTitle className="text-base sm:text-lg font-semibold">Operation Failed</AlertTitle>
                <AlertDescription className="text-sm sm:text-base mt-2">
                  {errorMessage || "An error occurred. Please try again."}
                </AlertDescription>
              </Alert>

              <Button 
                onClick={handleReset}
                className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold"
                size="lg"
              >
                <QrCode className="h-5 w-5 mr-2" />
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
