"use client"

import { useEffect, useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import QRScanner from "@/components/qr/QRScanner"
import { Loader2, QrCode, CheckCircle2, AlertTriangle, Info, XCircle } from "lucide-react"

type CheckResult =
  | {
      result: "eligible"
      eventId: number
      eventName: string
      userName: string | null
    }
  | {
      result: "duplicate"
      eventId: number
      attendanceTime: string
    }
  | {
      result: "not_registered"
      message: string
    }
  | {
      result: "unassigned_band"
    }

interface VolunteerMeResponse {
  volunteerId: number
  allowedEventIds: number[]
  role: string
}

export function AttendanceScanner() {
  const [volunteer, setVolunteer] = useState<VolunteerMeResponse | null>(null)
  const [loadingMe, setLoadingMe] = useState(true)
  const [checkLoading, setCheckLoading] = useState(false)
  const [markLoading, setMarkLoading] = useState(false)
  const [status, setStatus] = useState<CheckResult | null>(null)
  const [bandId, setBandId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const hasEvents = useMemo(() => (volunteer?.allowedEventIds?.length || 0) > 0, [volunteer])

  useEffect(() => {
    const fetchVolunteer = async () => {
      try {
        const token = localStorage.getItem("accessToken")
        if (!token) {
          throw new Error("No authentication token found. Please log in again.")
        }
        
        const res = await fetch("/api/volunteer/me", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        })
        
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({ error: "Unknown error" }))
          throw new Error(errorData.error || `Unable to load volunteer permissions (${res.status})`)
        }
        
        const data: VolunteerMeResponse = await res.json()
        setVolunteer(data)
      } catch (err: any) {
        console.error("Error fetching volunteer info:", err)
        setError(err.message || "Failed to load volunteer info")
      } finally {
        setLoadingMe(false)
      }
    }
    fetchVolunteer()
  }, [])

  const handleScan = async (data: string) => {
    if (checkLoading || markLoading) return
    setError(null)

    try {
      setCheckLoading(true)
      const parsed = JSON.parse(data)
      if (parsed.type !== "band" || !parsed.bandId) {
        throw new Error("Invalid band QR")
      }
      const token = localStorage.getItem("accessToken")
      const res = await fetch("/api/attendance/check-band", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          bandId: parsed.bandId,
          volunteerId: volunteer?.volunteerId,
        }),
      })

      if (!res.ok) {
        const msg = await res.text()
        throw new Error(msg || "Failed to check band")
      }

      const result = (await res.json()) as CheckResult
      setStatus(result)
      setBandId(parsed.bandId)
    } catch (err: any) {
      setError(err.message || "Failed to process scan")
      setStatus(null)
      setBandId(null)
    } finally {
      setCheckLoading(false)
    }
  }

  const handleConfirm = async () => {
    if (!bandId || !status || status.result !== "eligible" || !volunteer) return
    setError(null)
    try {
      setMarkLoading(true)
      const token = localStorage.getItem("accessToken")
      const res = await fetch("/api/attendance/mark", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          bandId,
          eventId: status.eventId,
          volunteerId: volunteer.volunteerId,
        }),
      })
      if (!res.ok) {
        const msg = await res.text()
        throw new Error(msg || "Failed to mark attendance")
      }
      const data = await res.json()
      setStatus({
        result: "duplicate",
        eventId: status.eventId,
        attendanceTime: data.attendedAt,
      })
    } catch (err: any) {
      setError(err.message || "Failed to mark attendance")
    } finally {
      setMarkLoading(false)
    }
  }

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-foreground">Attendance QR</h1>
        <p className="text-muted-foreground">
          Scan attendee bands to verify and record attendance for events you are assigned to.
        </p>
      </div>

      {loadingMe ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading permissions...
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Issue</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : !hasEvents ? (
        <Alert>
          <AlertTitle>No assigned events</AlertTitle>
          <AlertDescription>You are not assigned to any events for attendance.</AlertDescription>
        </Alert>
      ) : (
        <>
          <Card className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-600" />
              <p className="text-sm text-muted-foreground">
                Assigned events: {volunteer?.allowedEventIds.join(", ")}
              </p>
            </div>
            <div className="flex justify-center">
              <QRScanner onScan={handleScan} />
            </div>
            {(checkLoading || markLoading) && (
              <div className="flex items-center justify-center gap-2 text-blue-600">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm font-medium">{markLoading ? "Marking attendance..." : "Checking band..."}</span>
              </div>
            )}
          </Card>

          {status && (
            <Card className="p-4 space-y-3 border">
              {status.result === "eligible" && (
                <>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <p className="font-semibold text-green-700">Eligible for this event</p>
                  </div>
                  <div className="space-y-1 text-sm">
                    <p>
                      Event: <span className="font-semibold">{status.eventName}</span>
                    </p>
                    <p>
                      Student: <span className="font-semibold">{status.userName || "Unknown"}</span>
                    </p>
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      Ready to mark attendance
                    </Badge>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => { setStatus(null); setBandId(null); }}>
                      Scan again
                    </Button>
                    <Button onClick={handleConfirm} disabled={markLoading}>
                      {markLoading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Saving...
                        </span>
                      ) : (
                        "Mark attendance"
                      )}
                    </Button>
                  </div>
                </>
              )}

              {status.result === "duplicate" && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-amber-700">
                    <AlertTriangle className="w-5 h-5" />
                    <p className="font-semibold">Already marked</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Attendance was already recorded for this band.
                  </p>
                  <p className="text-xs text-muted-foreground">Last marked: {new Date(status.attendanceTime).toLocaleString()}</p>
                  <Button variant="outline" onClick={() => { setStatus(null); setBandId(null); }}>
                    Scan again
                  </Button>
                </div>
              )}

              {status.result === "not_registered" && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-red-700">
                    <XCircle className="w-5 h-5" />
                    <p className="font-semibold">Not registered</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{status.message}</p>
                  <Button variant="outline" onClick={() => { setStatus(null); setBandId(null); }}>
                    Scan again
                  </Button>
                </div>
              )}

              {status.result === "unassigned_band" && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-red-700">
                    <AlertTriangle className="w-5 h-5" />
                    <p className="font-semibold">Band not assigned</p>
                  </div>
                  <p className="text-sm text-muted-foreground">This band is not linked to any participant.</p>
                  <Button variant="outline" onClick={() => { setStatus(null); setBandId(null); }}>
                    Scan again
                  </Button>
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  )
}

