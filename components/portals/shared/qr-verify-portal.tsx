"use client"

/**
 * QR Verification Component for Portals
 * Reusable Gate QR Verification + Band Assignment Flow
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

export function QRVerifyPortal() {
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

      setScannedBandId(payload.bandId)

      // Assign band to user
      const accessToken = localStorage.getItem("accessToken")
      const response = await fetch("/api/qr/band/assign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          userId: verificationData?.user.id,
          bandId: payload.bandId,
          assignedBy: "portal-volunteer", // TODO: Get actual volunteer ID from context
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setErrorMessage(result.message || "Failed to assign band")
        setStep("error")
        return
      }

      setStep("success")
    } catch (err: any) {
      console.error("Error scanning band QR:", err)
      setErrorMessage(err.message || "Invalid QR code format")
      setStep("error")
    } finally {
      setLoading(false)
    }
  }

  // Reset workflow
  const handleReset = () => {
    setStep("scan-gate")
    setVerificationData(null)
    setScannedBandId(null)
    setErrorMessage(null)
    setLoading(false)
  }

  // Render different steps
  const renderStep = () => {
    switch (step) {
      case "scan-gate":
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <QrCode className="h-6 w-6" />
                Gate Pass Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 space-y-6">
              <Alert className="border-blue-200 bg-blue-50">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertTitle className="text-blue-900">Scan Gate Pass QR</AlertTitle>
                <AlertDescription className="text-blue-800">
                  Position the student's Gate Pass QR code in the camera view to verify their registration.
                </AlertDescription>
              </Alert>

              <div className="flex justify-center">
                <QRScanner
                  onScan={handleGateQRScan}
                />
              </div>

              {loading && (
                <div className="flex items-center justify-center gap-2 text-blue-600">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="text-sm font-medium">Verifying...</span>
                </div>
              )}
            </CardContent>
          </Card>
        )

      case "show-details":
        return (
          <div className="w-full max-w-2xl mx-auto space-y-4">
            <Card>
              <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
                <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                  <CheckCircle2 className="h-6 w-6" />
                  Verification Successful
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-4">
                {/* User Details */}
                <div className="grid gap-3">
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <User className="h-5 w-5 text-gray-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 font-medium">Full Name</p>
                      <p className="text-base font-semibold text-gray-900">
                        {verificationData?.user.fullName || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Mail className="h-5 w-5 text-gray-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 font-medium">Email</p>
                      <p className="text-sm text-gray-900">{verificationData?.user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Building2 className="h-5 w-5 text-gray-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 font-medium">College</p>
                      <p className="text-sm text-gray-900">
                        {verificationData?.user.collegeName || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Ticket className="h-5 w-5 text-gray-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 font-medium">Registered Events</p>
                      <p className="text-lg font-bold text-blue-600">
                        {verificationData?.registrationsCount || 0}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Band Status */}
                {verificationData?.bandAssigned ? (
                  <Alert className="border-red-200 bg-red-50">
                    <Ban className="h-5 w-5 text-red-600" />
                    <AlertTitle className="text-red-900 font-semibold">Band Already Assigned</AlertTitle>
                    <AlertDescription className="text-red-800">
                      This user already has a band assigned: <strong>{verificationData.bandId}</strong>
                      <br />
                      Cannot assign another band.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert className="border-blue-200 bg-blue-50">
                    <AlertCircle className="h-5 w-5 text-blue-600" />
                    <AlertTitle className="text-blue-900 font-semibold">No Band Assigned</AlertTitle>
                    <AlertDescription className="text-blue-800">
                      This user does not have a band yet. Click "Continue" to scan and assign a Band QR.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={handleReset}
                    className="flex-1 h-12 font-semibold"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  {!verificationData?.bandAssigned && (
                    <Button
                      onClick={handleContinueToBand}
                      className="flex-1 h-12 font-semibold bg-blue-600 hover:bg-blue-700"
                    >
                      Continue → Link Band QR
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case "scan-band":
        return (
          <div className="w-full max-w-2xl mx-auto space-y-4">
            <Card className="border-blue-200">
              <CardHeader className="bg-blue-50 border-b">
                <CardTitle className="text-lg text-blue-900">
                  Assigning Band to: <strong>{verificationData?.user.fullName}</strong>
                </CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                  <QrCode className="h-6 w-6" />
                  Scan Band QR
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-6">
                <Alert className="border-purple-200 bg-purple-50">
                  <AlertCircle className="h-4 w-4 text-purple-600" />
                  <AlertTitle className="text-purple-900">Scan Band QR Code</AlertTitle>
                  <AlertDescription className="text-purple-800">
                    Position the Band QR code in the camera view to assign it to this user.
                  </AlertDescription>
                </Alert>

                <div className="flex justify-center">
                <QRScanner
                  onScan={handleBandQRScan}
                />
                </div>

                {loading && (
                  <div className="flex items-center justify-center gap-2 text-purple-600">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="text-sm font-medium">Assigning band...</span>
                  </div>
                )}

                <Button
                  variant="outline"
                  onClick={handleReset}
                  className="w-full h-12 font-semibold"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </CardContent>
            </Card>
          </div>
        )

      case "success":
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <CheckCircle2 className="h-6 w-6" />
                Band Successfully Assigned!
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 space-y-6">
              <div className="text-center space-y-4 py-6">
                <div className="flex justify-center">
                  <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="h-12 w-12 text-green-600" />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-lg font-semibold text-gray-900">
                    {verificationData?.user.fullName}
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <Badge className="text-base px-4 py-1 bg-blue-600">
                      Band ID: {scannedBandId}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">
                    Assigned at {new Date().toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <Button
                onClick={handleReset}
                className="w-full h-12 font-semibold bg-blue-600 hover:bg-blue-700"
              >
                Return to Scanner
              </Button>
            </CardContent>
          </Card>
        )

      case "error":
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader className="bg-gradient-to-r from-red-600 to-rose-600 text-white">
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <XCircle className="h-6 w-6" />
                Error
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 space-y-6">
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <AlertTitle className="text-red-900 font-semibold">Verification Failed</AlertTitle>
                <AlertDescription className="text-red-800">
                  {errorMessage || "An unexpected error occurred"}
                </AlertDescription>
              </Alert>

              <Button
                onClick={handleReset}
                className="w-full h-12 font-semibold"
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        )
    }
  }

  return (
    <div className="min-h-screen bg-black p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6 pt-10 md:pt-0 space-y-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            QR Verification & Band Assignment
          </h1>
          <p className="text-sm sm:text-base text-gray-100">
            Scan gate passes and assign bands to participants
          </p>
        </div>

        {renderStep()}
      </div>
    </div>
  )
}

