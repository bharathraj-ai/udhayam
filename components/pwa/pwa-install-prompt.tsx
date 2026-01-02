"use client"

import { useState, useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Download, X, ExternalLink } from "lucide-react"

export function PWAInstallPrompt() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [wasInstalled, setWasInstalled] = useState(false)

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return

    // Check if app is already installed/running in standalone mode
    const checkStandalone = () => {
      const isStandaloneMode = 
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as any).standalone === true ||
        document.referrer.includes("android-app://")
      
      setIsStandalone(isStandaloneMode)
      setIsInstalled(isStandaloneMode)
      
      return isStandaloneMode
    }

    if (checkStandalone()) {
      // If already in standalone mode, don't show any prompt
      return
    }

    // Check if user has dismissed the prompt
    const dismissed = localStorage.getItem("pwa-install-dismissed")
    if (dismissed) {
      const dismissedTime = parseInt(dismissed, 10)
      const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24)
      // Show again after 7 days
      if (daysSinceDismissed < 7) {
        return
      }
    }

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    // Listen for appinstalled event
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setWasInstalled(true)
      localStorage.setItem("pwa-installed", "true")
      setShowPrompt(false)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    window.addEventListener("appinstalled", handleAppInstalled)

    // Check if app is already installed (check localStorage for installation status)
    const installed = localStorage.getItem("pwa-installed") === "true"
    setWasInstalled(installed)
    
    let timer: NodeJS.Timeout | null = null

    if (installed && !checkStandalone()) {
      // App was installed but user is viewing in browser - show open prompt
      timer = setTimeout(() => {
        setShowPrompt(true)
      }, 2000)
    } else {
      // Show install prompt on entry (home page or public page)
      const isHomePage = 
        pathname === "/" ||
        pathname === "/public" ||
        (pathname === "/public" && (!searchParams?.get("page") || searchParams?.get("page") === "home"))

      if (isHomePage) {
        timer = setTimeout(() => {
          setShowPrompt(true)
        }, 2000) // Show after 2 seconds on home page
      }
    }

    return () => {
      if (timer) clearTimeout(timer)
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
      window.removeEventListener("appinstalled", handleAppInstalled)
    }
  }, [pathname, searchParams])

  const handleInstall = async () => {
    if (!deferredPrompt) {
      // For iOS, show instructions
      if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
        alert(
          "To install UDHAYAM:\n\n" +
          "1. Tap the Share button (square with arrow)\n" +
          "2. Scroll down and tap 'Add to Home Screen'\n" +
          "3. Tap 'Add' to confirm"
        )
        handleDismiss()
        return
      }
      // For Android or other platforms without prompt, show instructions
      alert(
        "To install UDHAYAM:\n\n" +
        "1. Look for the install icon in your browser's address bar\n" +
        "2. Or go to your browser menu and select 'Install App' or 'Add to Home Screen'"
      )
      return
    }

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice

    if (outcome === "accepted") {
      setShowPrompt(false)
      setIsInstalled(true)
      localStorage.setItem("pwa-installed", "true")
    }

    setDeferredPrompt(null)
  }

  const handleOpenPWA = () => {
    // Try to open the PWA by redirecting to the app URL
    // On mobile, this should open the installed app
    const currentUrl = window.location.href
    const appUrl = currentUrl.replace(/^https?:\/\//, "").split("/")[0]
    
    // For Android, try to open the app intent
    if (/Android/.test(navigator.userAgent)) {
      window.location.href = `intent://${appUrl}#Intent;scheme=https;package=com.udhayam.app;end`
    } else {
      // For other platforms, just show a message
      alert(
        "To open UDHAYAM app:\n\n" +
        "1. Look for the UDHAYAM app icon on your home screen\n" +
        "2. Tap it to open the app\n\n" +
        "If you don't see the app, please install it first."
      )
    }
    handleDismiss()
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    localStorage.setItem("pwa-install-dismissed", Date.now().toString())
  }

  // Don't show anything if already in standalone mode
  if (isStandalone) {
    return null
  }

  if (!showPrompt) {
    return null
  }

  // Show "Open PWA" prompt if installed but viewing in browser
  if (wasInstalled && !isStandalone) {
    return (
      <div className="fixed top-16 left-0 right-0 z-40 px-4 md:px-8 pt-4 pointer-events-none">
        <Card className="max-w-md mx-auto pointer-events-auto shadow-2xl border border-border bg-card">
          <div className="p-4 flex items-start gap-4">
            <div className="flex-1">
              <h3 className="font-bold text-card-foreground mb-1 flex items-center gap-2">
                <ExternalLink className="w-5 h-5 text-green-600 dark:text-green-400" />
                Open UDHAYAM App
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                You have UDHAYAM installed! Open the app for a better experience with faster loading and offline access.
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={handleOpenPWA}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Open App
                </Button>
                <Button
                  onClick={handleDismiss}
                  variant="outline"
                  size="sm"
                  className="border-border"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  // Show install prompt
  return (
    <div className="fixed top-16 left-0 right-0 z-40 px-4 md:px-8 pt-4 pointer-events-none">
      <Card className="max-w-md mx-auto pointer-events-auto shadow-2xl border border-border bg-card">
        <div className="p-4 flex items-start gap-4">
          <div className="flex-1">
            <h3 className="font-bold text-card-foreground mb-1 flex items-center gap-2">
              <Download className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Install UDHAYAM App
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
              Install our app for the best experience! Get faster access, offline support, and never miss an event.
            </p>
            <div className="flex gap-2">
              <Button
                onClick={handleInstall}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Install Now
              </Button>
              <Button
                onClick={handleDismiss}
                variant="outline"
                size="sm"
                className="border-border"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

