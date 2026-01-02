"use client"

/**
 * Band QR Generation Page
 * Admin tool for generating bulk wristband QR codes
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertCircle, CheckCircle2, Download, Package, QrCode } from "lucide-react"

interface BandQR {
  qrId: string
  qrImage: string
  status: string
}

interface GenerateResponse {
  templateId: string
  bands: BandQR[]
}

export default function BandGeneratePage() {
  const [count, setCount] = useState<string>("10")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<GenerateResponse | null>(null)

  const handleGenerate = async () => {
    try {
      setLoading(true)
      setError(null)
      setResult(null)

      const numCount = parseInt(count)
      if (isNaN(numCount) || numCount < 1 || numCount > 1000) {
        setError("Count must be between 1 and 1000")
        return
      }

      const accessToken = localStorage.getItem("accessToken")
      if (!accessToken) {
        setError("Not authenticated. Please log in.")
        return
      }

      const response = await fetch("/api/qr/band/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ count: numCount }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to generate bands")
      }

      const data: GenerateResponse = await response.json()
      setResult(data)
    } catch (err: any) {
      console.error("Error generating bands:", err)
      setError(err.message || "Failed to generate bands")
    } finally {
      setLoading(false)
    }
  }

  const handleExportCSV = () => {
    if (!result) return

    // Create CSV content
    const headers = ["QR ID", "Status", "Template ID"]
    const rows = result.bands.map(band => [
      band.qrId,
      band.status,
      result.templateId,
    ])

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(",")),
    ].join("\n")

    // Download CSV
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `bands_${result.templateId}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handlePrintQRCodes = () => {
    if (!result) return

    // Create a printable page with all QR codes
    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Band QR Codes - ${result.templateId}</title>
          <style>
            body { font-family: Arial, sans-serif; }
            .qr-container { 
              display: inline-block; 
              margin: 10px; 
              padding: 10px; 
              border: 1px solid #ccc;
              text-align: center;
              page-break-inside: avoid;
            }
            .qr-image { width: 150px; height: 150px; }
            .qr-id { margin-top: 5px; font-weight: bold; }
            @media print {
              .qr-container { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <h1>Band QR Codes</h1>
          <p>Template ID: ${result.templateId}</p>
          <p>Total Bands: ${result.bands.length}</p>
          <hr />
          ${result.bands
            .map(
              band => `
            <div class="qr-container">
              <img src="${band.qrImage}" alt="${band.qrId}" class="qr-image" />
              <div class="qr-id">${band.qrId}</div>
            </div>
          `
            )
            .join("")}
        </body>
      </html>
    `

    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
    }, 250)
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Generate Band QR Codes</h1>
        <p className="text-muted-foreground">Create bulk wristband QR codes for distribution</p>
      </div>

      {/* Generation Form */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="h-5 w-5 mr-2" />
            Bulk Generation
          </CardTitle>
          <CardDescription>Specify the number of band QR codes to generate</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1 max-w-xs">
              <label htmlFor="count" className="block text-sm font-medium mb-2">
                Number of Bands
              </label>
              <Input
                id="count"
                type="number"
                min="1"
                max="1000"
                value={count}
                onChange={e => setCount(e.target.value)}
                placeholder="Enter count (1-1000)"
                disabled={loading}
              />
            </div>
            <Button onClick={handleGenerate} disabled={loading}>
              {loading ? "Generating..." : "Generate Bands"}
            </Button>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <CheckCircle2 className="h-5 w-5 mr-2 text-green-500" />
                  Generation Complete
                </span>
                <Badge variant="default">{result.bands.length} Bands</Badge>
              </CardTitle>
              <CardDescription>Template ID: {result.templateId}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <Button onClick={handleExportCSV} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                <Button onClick={handlePrintQRCodes} variant="outline">
                  <QrCode className="h-4 w-4 mr-2" />
                  Print QR Codes
                </Button>
              </div>

              <Alert>
                <AlertDescription>
                  QR codes have been generated successfully. You can export the list as CSV or print them for
                  physical distribution.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* Table */}
          <Card>
            <CardHeader>
              <CardTitle>Generated Bands</CardTitle>
              <CardDescription>List of all generated band QR codes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>QR ID</TableHead>
                    <TableHead>QR Code</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.bands.map(band => (
                    <TableRow key={band.qrId}>
                      <TableCell className="font-mono font-semibold">{band.qrId}</TableCell>
                      <TableCell>
                        <img src={band.qrImage} alt={band.qrId} className="w-16 h-16" />
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{band.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}




