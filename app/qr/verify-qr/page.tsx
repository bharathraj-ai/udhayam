"use client"

import { useState, useCallback } from "react"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { CheckCircle2, AlertTriangle, ShieldCheck, Camera } from "lucide-react"

const QrScanner = dynamic(() => import("@/components/qr/QRScanner"), { ssr: false })

type VerifyResponse =
  | { status: "ok"; user: { displayName?: string | null; collegeName?: string | null; collegeCode?: string | null; email: string } }
  | { status: "invalid" | "expired"; error?: string }

export default function VerifyQrPage() {
  const [payload, setPayload] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<VerifyResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [scannerActive, setScannerActive] = useState(false)

  const runVerify = useCallback(
    async (raw: string) => {
      setLoading(true)
      setError(null)
      setResult(null)
      try {
        const res = await fetch("/api/qr/entry-verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ qrPayload: raw.trim() }),
        })
        const data: VerifyResponse = await res.json()
        setResult(data)
        if (!res.ok) {
          setError((data as any).error || "Verification failed")
        }
      } catch (err: any) {
        setError(err.message || "Verification failed")
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const handleVerify = async () => {
    await runVerify(payload)
  }

  const handleScan = (decodedText: string) => {
    if (!decodedText) return
    setPayload(decodedText)
    setScannerActive(false)
    runVerify(decodedText)
  }

  const handleScanError = (error: string) => {
    console.error("QR scan error", error)
    setError("Scanner error. Try again or paste payload manually.")
  }

  const renderResult = () => {
    if (!result) return null

    if (result.status === "ok") {
      return (
        <div className="rounded-md border border-green-200 bg-green-50 p-4">
          <div className="flex items-center gap-2 text-green-800">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-semibold">Valid QR</span>
          </div>
          <div className="mt-3 space-y-1 text-sm text-green-900">
            <p><span className="font-semibold">Name:</span> {result.user.displayName || "N/A"}</p>
            <p><span className="font-semibold">College:</span> {result.user.collegeName || result.user.collegeCode || "N/A"}</p>
            <p><span className="font-semibold">Email:</span> {result.user.email}</p>
          </div>
        </div>
      )
    }

    return (
      <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-center gap-2 text-amber-800">
          <AlertTriangle className="h-5 w-5" />
          <span className="font-semibold">
            {result.status === "expired" ? "QR Expired" : "Invalid QR"}
          </span>
        </div>
        {result.error && (
          <p className="mt-2 text-sm text-amber-900">{result.error}</p>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <p className="text-sm uppercase tracking-wide text-muted-foreground">
            Gate Pass
          </p>
          <div className="text-right">
            <h1 className="text-3xl font-bold">Verify Entry QR</h1>
            <p className="text-muted-foreground">
              Scan or paste a QR payload to verify and see user details.
            </p>
          </div>
        </div>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4" />
            Payloads are signed; verification checks signature and freshness.
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant={scannerActive ? "default" : "outline"}
              onClick={() => setScannerActive((v) => !v)}
              className="gap-2"
            >
              <Camera className="h-4 w-4" />
              {scannerActive ? "Stop Scanner" : "Scan with Camera"}
            </Button>
          </div>

          {scannerActive && (
            <QrScanner
              onScan={handleScan}
              onError={handleScanError}
            />
          )}

          <Input
            placeholder="Paste QR payload (base64)..."
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
          />
          <Button onClick={handleVerify} disabled={!payload.trim() || loading}>
            {loading ? "Verifying..." : "Verify QR"}
          </Button>

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {renderResult()}
        </Card>
      </div>
    </div>
  )
}

