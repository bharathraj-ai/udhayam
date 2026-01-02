"use client"

/**
 * Shared QR Scanner Component
 * Uses html5-qrcode library for QR scanning
 * Optimized for mobile devices with perfect 1:1 ratio
 */

import { useEffect, useRef, useState } from "react"
import { Html5Qrcode } from "html5-qrcode"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Camera, CameraOff, AlertCircle, Scan, RefreshCw, Settings } from "lucide-react"

interface QRScannerProps {
  onScan: (data: string) => void | Promise<void>
  onError?: (error: string) => void
  autoStart?: boolean
}

export default function QRScanner({ onScan, onError, autoStart = false }: QRScannerProps) {
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [permissionDenied, setPermissionDenied] = useState(false)
  const [scannerId, setScannerId] = useState<string | null>(null)
  const [isRequestingPermission, setIsRequestingPermission] = useState(false)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const isStoppingRef = useRef(false)

  // Generate scanner ID only on client side to avoid hydration mismatch
  useEffect(() => {
    if (!scannerId) {
      setScannerId("qr-reader-" + Math.random().toString(36).substr(2, 9))
    }
  }, [scannerId])

  // Check camera permissions (non-blocking)
  useEffect(() => {
    const checkPermissions = async () => {
      try {
        // Check for secure context first
        const isSecure = window.isSecureContext

        if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
          // Don't pre-check permission state - just set to null (unknown)
          // We'll detect actual permission status when user tries to start camera
          setHasPermission(null)
          setPermissionDenied(false)
        } else {
          setHasPermission(false)
          // Specific error message for insecure contexts (common when testing on mobile via IP)
          if (!isSecure) {
            setError("Camera access requires a secure connection (HTTPS). If testing locally on mobile, you may need to set up HTTPS.")
          } else {
            setError("Camera API not available in this browser.")
          }
        }
      } catch (err: any) {
        // Fallback for older browsers
        setHasPermission(null)
        console.warn("Permission check error:", err)
      }
    }
    checkPermissions()
  }, [])

  // Function to request camera permission explicitly
  const requestCameraPermission = async () => {
    setIsRequestingPermission(true)
    setError(null)

    try {
      // Try to get camera access - this will prompt the user
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      })

      // Permission granted - stop the stream immediately
      stream.getTracks().forEach(track => track.stop())

      setHasPermission(true)
      setPermissionDenied(false)
      setError(null)

      // Auto-start scanning after permission granted
      setTimeout(() => {
        startScanning()
      }, 100)
    } catch (err: any) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setPermissionDenied(true)
        setHasPermission(false)
        setError("Camera permission denied. Please enable camera access in your browser settings and try again.")
      } else if (err.name === 'NotFoundError') {
        setError("No camera found. Please connect a camera device.")
        setHasPermission(false)
      } else {
        setError(err.message || "Failed to access camera.")
      }
    } finally {
      setIsRequestingPermission(false)
    }
  }

  // Auto-start if enabled and permission granted
  useEffect(() => {
    if (autoStart && hasPermission === true && !scanning && !scannerRef.current && scannerId) {
      startScanning()
    }
  }, [autoStart, hasPermission, scannerId])

  const startScanning = async () => {
    try {
      setError(null)
      isStoppingRef.current = false

      if (!scannerId) {
        throw new Error("Scanner not ready. Please wait a moment and try again.")
      }

      if (scannerRef.current && scannerRef.current.isScanning) {
        return
      }

      setScanning(true)

      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode(scannerId)
      }

      await new Promise(resolve => setTimeout(resolve, 300))

      const devices = await Html5Qrcode.getCameras()

      if (devices.length === 0) {
        throw new Error("No camera found. Please connect a camera device.")
      }

      let cameraId: string | { facingMode: string } = { facingMode: "environment" }
      const backCamera = devices.find(device =>
        device.label.toLowerCase().includes("back") ||
        device.label.toLowerCase().includes("rear") ||
        device.label.toLowerCase().includes("environment")
      )
      if (backCamera) {
        cameraId = backCamera.id
      } else if (devices.length > 0) {
        cameraId = devices[0].id
      }

      // Calculate responsive QR box size based on viewport
      const viewportWidth = window.innerWidth
      const isMobile = viewportWidth < 640
      const containerMaxSize = Math.min(viewportWidth * 0.85, isMobile ? 320 : 400)
      const qrBoxSize = Math.floor(containerMaxSize * 0.85)


      const config = {
        fps: 10,
        qrbox: { width: qrBoxSize, height: qrBoxSize },
        aspectRatio: 1.0,
        disableFlip: false,
        supportedScanTypes: [],
        showTorchButtonIfSupported: true,
        showZoomSliderIfSupported: false,
        videoConstraints: {
          facingMode: "environment"
        }
      }

      await scannerRef.current.start(
        cameraId,
        config,
        async (decodedText) => {
          try {
            await onScan(decodedText)
            await stopScanning()
          } catch (err: any) {
            console.error("Error processing QR code:", err)
            const msg = err.message || "Failed to process QR code"
            setError(msg)
            if (onError) onError(msg)
          }
        },
        (errorMessage) => {
          if (errorMessage.includes("NotFoundException") ||
            errorMessage.includes("No MultiFormat Readers") ||
            errorMessage.includes("QR code parse error")) {
            return
          }

          if (errorMessage.includes("NotAllowedError") || errorMessage.includes("Permission denied")) {
            setError("Camera access denied. Please allow camera access in your browser settings.")
            setScanning(false)
            setHasPermission(false)
            setPermissionDenied(true)
          } else if (errorMessage.includes("NotFoundError") || errorMessage.includes("No camera")) {
            setError("No camera found. Please connect a camera device.")
            setScanning(false)
            setHasPermission(false)
          } else if (errorMessage.includes("NotReadableError") || errorMessage.includes("TrackStartError")) {
            setError("Camera is being used by another application. Please close other apps using the camera.")
            setScanning(false)
            setHasPermission(false)
          }
        }
      )
      setHasPermission(true)
      setPermissionDenied(false)

      // Apply clean styling after camera starts
      setTimeout(() => {
        const videoElement = document.querySelector(`#${scannerId} video`) as HTMLVideoElement
        const containerDiv = document.querySelector(`#${scannerId} > div`) as HTMLDivElement
        const scannerContainer = document.querySelector(`#${scannerId}`) as HTMLElement
        const placeholder = document.querySelector(`[data-placeholder="${scannerId}"]`) as HTMLElement
        const overlayTexts = document.querySelectorAll(`#${scannerId} span`)
        const overlayDivs = Array.from(document.querySelectorAll(`#${scannerId} div`)).filter(
          (el) => (el as HTMLElement).innerText?.toLowerCase().includes("scanner paused")
        )

        // Hide placeholder immediately
        if (placeholder) {
          placeholder.style.display = "none"
          placeholder.style.visibility = "hidden"
          placeholder.style.opacity = "0"
        }

        if (scannerContainer) {
          scannerContainer.style.width = "100%"
          scannerContainer.style.height = "100%"
          scannerContainer.style.aspectRatio = "1/1"
          scannerContainer.style.margin = "0"
          scannerContainer.style.padding = "0"
          scannerContainer.style.border = "none"
          scannerContainer.style.borderRadius = "0.5rem"
          scannerContainer.style.background = "transparent"
          scannerContainer.style.overflow = "hidden"
        }

        if (containerDiv) {
          containerDiv.style.width = "100%"
          containerDiv.style.height = "100%"
          containerDiv.style.aspectRatio = "1/1"
          containerDiv.style.borderRadius = "0.5rem"
          containerDiv.style.overflow = "hidden"
          containerDiv.style.position = "relative"
          containerDiv.style.background = "transparent"
          containerDiv.style.margin = "0"
          containerDiv.style.padding = "0"
          containerDiv.style.border = "none"
        }

        if (videoElement) {
          videoElement.style.width = "100%"
          videoElement.style.height = "100%"
          videoElement.style.minWidth = "100%"
          videoElement.style.minHeight = "100%"
          videoElement.style.maxWidth = "100%"
          videoElement.style.maxHeight = "100%"
          videoElement.style.objectFit = "cover"
          videoElement.style.position = "absolute"
          videoElement.style.top = "0"
          videoElement.style.left = "0"
          videoElement.style.right = "0"
          videoElement.style.bottom = "0"
          videoElement.style.zIndex = "1"
          videoElement.style.borderRadius = "0.5rem"
          videoElement.style.aspectRatio = "1/1"
          videoElement.style.background = "transparent"
          videoElement.style.display = "block"
          videoElement.style.visibility = "visible"
          videoElement.style.opacity = "1"
        }

        // Hide any library overlay text such as "Scanner paused"
        overlayTexts.forEach((el) => {
          const span = el as HTMLElement
          span.style.display = "none"
        })
        overlayDivs.forEach((el) => {
          const div = el as HTMLElement
          div.style.display = "none"
        })
      }, 500)

    } catch (err: any) {
      console.error("Full camera error object:", err);
      let errorMessage = `Failed to start camera: ${err.message || "Unknown error"}`

      if (err.name) {
        errorMessage += ` (${err.name})`
      }

      if (err.name === "NotAllowedError" || err.message?.includes("permission")) {
        errorMessage = "Camera permission denied. Please allow camera access in your browser settings."
        setPermissionDenied(true)
      } else if (err.name === "NotFoundError" || err.message?.includes("camera")) {
        errorMessage = "No camera found. Please connect a camera device."
      } else if (err.name === "NotReadableError" || err.message?.includes("in use")) {
        errorMessage = "Camera is in use by another app or tab. Please close them and try again."
      } else if (err.name === "OverconstrainedError") {
        errorMessage = "Camera constraints not satisfied. Trying fallback configuration..."
        // Retry with looser constraints could go here, but for now just report it
      }

      setError(errorMessage)
      setScanning(false)
      setHasPermission(false)
    }
  }

  const stopScanning = async () => {
    try {
      if (isStoppingRef.current) return
      isStoppingRef.current = true

      const scanner = scannerRef.current
      if (!scanner) return

      if (scanner.isScanning) {
        try {
          await scanner.stop()
        } catch (err) {
          console.warn("Stop scanner warning:", err)
        }
      }

      try {
        await scanner.clear()
      } catch (err) {
        console.warn("Clear scanner warning:", err)
      }

      setScanning(false)
    } catch (err) {
      console.error("Error stopping scanner:", err)
      setScanning(false)
    }
  }

  useEffect(() => {
    return () => {
      stopScanning().catch(console.error)
    }
  }, [])

  if (!scannerId) {
    return (
      <div className="flex flex-col items-center space-y-4">
        <div className="w-full max-w-[85vw] aspect-square bg-black rounded-lg flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-full bg-gray-700/50 flex items-center justify-center animate-pulse">
              <Camera className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm text-gray-400">Initializing...</p>
          </div>
        </div>
        <Button disabled className="w-full max-w-sm h-12">
          <Camera className="h-5 w-5 mr-2" />
          Loading...
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Clean scanner container - no borders, perfect 1:1 */}
      <div className="relative w-full flex justify-center">
        <div
          id={scannerId}
          data-scanning={scanning}
          className="relative w-full max-w-[85vw] aspect-square rounded-lg overflow-hidden"
          style={{
            maxHeight: "85vw",
            minHeight: "280px",
            background: scanning ? "transparent" : "#000"
          }}
        >
          {/* Placeholder when not scanning */}
          {!scanning && (
            <div
              data-placeholder={scannerId}
              className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900/95 to-slate-800/95 rounded-lg pointer-events-none"
              style={{ zIndex: 10 }}
            >
              <div className="text-center space-y-3 p-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border-2 border-blue-400/30">
                  <Camera className="w-8 h-8 text-blue-400" />
                </div>
                <div>
                  <p className="text-lg font-bold text-white mb-1">QR Scanner</p>
                  <p className="text-xs text-gray-300">1:1 Square View</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Clean styles - single source of truth */}
        <style dangerouslySetInnerHTML={{
          __html: `
            #${scannerId} {
              position: relative !important;
              overflow: hidden !important;
              display: block !important;
              border-radius: 0.5rem !important;
              width: 100% !important;
              max-width: 85vw !important;
              aspect-ratio: 1/1 !important;
              max-height: 85vw !important;
              margin: 0 auto !important;
              background: transparent !important;
              border: none !important;
              padding: 0 !important;
            }
            #${scannerId} > div {
              width: 100% !important;
              height: 100% !important;
              aspect-ratio: 1/1 !important;
              position: relative !important;
              overflow: hidden !important;
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
              border-radius: 0.5rem !important;
              box-sizing: border-box !important;
              background: transparent !important;
              border: none !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            #${scannerId} video {
              width: 100% !important;
              height: 100% !important;
              min-width: 100% !important;
              min-height: 100% !important;
              aspect-ratio: 1/1 !important;
              display: block !important;
              object-fit: cover !important;
              border-radius: 0.5rem !important;
              position: absolute !important;
              top: 0 !important;
              left: 0 !important;
              right: 0 !important;
              bottom: 0 !important;
              z-index: 1 !important;
              background: transparent !important;
              box-sizing: border-box !important;
              border: none !important;
            }
            #${scannerId} canvas {
              display: none !important;
            }
            #${scannerId} #qr-shaded-region {
              border: none !important;
              box-shadow: none !important;
              background: transparent !important;
              position: relative !important;
              z-index: 15 !important;
            }
            #${scannerId} #qr-shaded-region > div {
              border: none !important;
            }
            /* Hide placeholder when scanning */
            #${scannerId}[data-scanning="true"] ~ [data-placeholder] {
              display: none !important;
            }
            /* Responsive QR box - maintains 1:1 ratio */
            @media (max-width: 640px) {
              #${scannerId} {
                max-width: 85vw !important;
                max-height: 85vw !important;
                min-height: 280px !important;
              }
              #${scannerId} #qr-shaded-region {
                width: 75% !important;
                height: 75% !important;
                max-width: 240px !important;
                max-height: 240px !important;
              }
            }
            @media (min-width: 641px) {
              #${scannerId} {
                max-width: 400px !important;
                max-height: 400px !important;
              }
              #${scannerId} #qr-shaded-region {
                width: 75% !important;
                height: 75% !important;
                max-width: 300px !important;
                max-height: 300px !important;
              }
            }
          `
        }} />
      </div>

      {/* Controls */}
      <div className="flex justify-center px-4">
        {!scanning ? (
          <Button
            onClick={permissionDenied ? requestCameraPermission : startScanning}
            disabled={isRequestingPermission}
            className={`w-full max-w-sm h-12 text-base font-semibold shadow-lg ${permissionDenied
              ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
              : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              }`}
            size="lg"
          >
            {isRequestingPermission ? (
              <>
                <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                Requesting...
              </>
            ) : permissionDenied ? (
              <>
                <RefreshCw className="h-5 w-5 mr-2" />
                Request Camera Permission
              </>
            ) : (
              <>
                <Camera className="h-5 w-5 mr-2" />
                Start Camera
              </>
            )}
          </Button>
        ) : (
          <Button
            onClick={stopScanning}
            variant="destructive"
            className="w-full max-w-sm h-12 text-base font-semibold shadow-lg"
            size="lg"
          >
            <CameraOff className="h-5 w-5 mr-2" />
            Stop Camera
          </Button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <Alert variant="destructive" className="border-2">
          <AlertCircle className="h-5 w-5" />
          <AlertDescription className="font-medium">{error}</AlertDescription>
        </Alert>
      )}

      {/* Permission denied help */}
      {permissionDenied && (
        <Alert className="bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-700 border-2">
          <Settings className="h-5 w-5 text-amber-600" />
          <AlertDescription className="text-amber-900 dark:text-amber-100">
            <strong className="block mb-2 text-base">Camera Permission Required</strong>
            <p className="text-sm mb-3">Camera access was denied. To enable it:</p>
            <ul className="list-disc list-inside space-y-1 text-sm mb-3">
              <li><strong>Chrome/Edge:</strong> Click the lock icon in the address bar → Site settings → Camera → Allow</li>
              <li><strong>Safari:</strong> Settings → Safari → Camera → Allow</li>
              <li><strong>Firefox:</strong> Click the lock icon → Clear permission → Refresh</li>
            </ul>
            <p className="text-xs text-amber-700 dark:text-amber-300">After enabling, click "Request Camera Permission" above.</p>
          </AlertDescription>
        </Alert>
      )}

      {/* Instructions */}
      {scanning && !error && (
        <Alert className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200 dark:border-green-800 mx-4">
          <AlertDescription className="text-green-900 dark:text-green-100">
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Scan className="h-3 w-3 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold mb-1 text-sm">Scanning Active</p>
                <p className="text-xs">Position the QR code in the camera view</p>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}