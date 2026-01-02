"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Loader2, CreditCard, CheckCircle2, AlertCircle } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { getAllPassOptions } from "@/lib/pass-config"
import type { PassType, PassDuration, EventCategory } from "@prisma/client"

interface PassOption {
  passType: PassType
  category: EventCategory
  duration: PassDuration
  price: number
}

export function PassPurchase() {
  const router = useRouter()
  const { user, userData } = useAuth()
  const [passOptions] = useState<PassOption[]>(getAllPassOptions())
  const [selectedPass, setSelectedPass] = useState<PassOption | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentData, setPaymentData] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
  })
  const [step, setStep] = useState<"select" | "payment" | "success">("select")

  useEffect(() => {
    if (!user || !userData) {
      router.push("/public/auth/login")
    }
  }, [user, userData, router])

  const handleSelectPass = (pass: PassOption) => {
    setSelectedPass(pass)
    // Reset date selection when changing pass
    setSelectedDate("")
    setStep("payment")
    setError(null)
  }

  const handlePaymentChange = (field: string, value: string) => {
    setPaymentData((prev) => ({ ...prev, [field]: value }))
  }

  const handlePurchase = async () => {
    if (!selectedPass) return

    // Validate date selection for Silver (OneDay) passes
    if (selectedPass.duration === "OneDay" && !selectedDate) {
      setError("Please select a date for your pass")
      return
    }

    if (!paymentData.cardNumber || !paymentData.expiry || !paymentData.cvv) {
      setError("Please fill in all payment details")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const token = localStorage.getItem("accessToken")

      // Get Google ID for Google OAuth users
      let googleId: string | null = null
      if (!token && typeof window !== "undefined") {
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser)
            googleId = parsed?.googleId || null
          } catch {
            googleId = null
          }
        }
      }

      if (!token && !googleId && !userData?.id) {
        throw new Error("Not authenticated")
      }

      // Build headers and URL
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      }

      if (token) {
        headers.Authorization = `Bearer ${token}`
      } else if (googleId) {
        headers["x-google-id"] = googleId
      }

      // Build URL with userId or googleId if no token
      let url = "/api/passes"
      if (!token && userData?.id) {
        url = `/api/passes?userId=${userData.id}`
      } else if (!token && googleId) {
        url = `/api/passes?googleId=${encodeURIComponent(googleId)}`
      }

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          passType: selectedPass.passType,
          category: selectedPass.category,
          duration: selectedPass.duration,
          price: selectedPass.price,
          festStartDate: selectedPass.duration === "OneDay" ? selectedDate : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to purchase pass")
      }

      setStep("success")
    } catch (err: any) {
      setError(err.message || "Failed to purchase pass. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const getPassLabel = (pass: PassOption) => {
    return `${pass.passType} ${pass.category} - ${pass.duration === "OneDay" ? "1 Day" : "2 Days"}`
  }

  if (step === "success") {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-12">
        <Card className="p-8 text-center bg-[#fdfbf7] border-4 border-[#c9a227] relative overflow-hidden">
          {/* Corner Ornaments */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#c9a227] rounded-tl-xl" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#c9a227] rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#c9a227] rounded-bl-xl" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#c9a227] rounded-br-xl" />

          <CheckCircle2 className="w-16 h-16 text-[#c9a227] mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-[#0d1321] mb-2 font-decorative">Pass Purchased Successfully!</h2>
          <p className="text-[#8b7355] mb-6 font-serif">
            Your {selectedPass && getPassLabel(selectedPass)} pass has been activated.
          </p>
          <div className="flex gap-4 justify-center">
            <Button onClick={() => router.push("/public?page=events")} className="bg-[#0d1321] hover:bg-[#1a2333] text-[#c9a227] border border-[#c9a227]">
              Browse Events
            </Button>
            <Button onClick={() => router.push("/portal/user?page=dashboard")} variant="outline" className="border-[#c9a227] text-[#8b7355] hover:bg-[#c9a227]/10">
              Go to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  if (step === "payment") {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-12">
        <Card className="p-8 space-y-6 bg-[#0d1321] border-2 border-[#c9a227] shadow-[0_0_50px_rgba(201,162,39,0.1)]">
          <div>
            <h2 className="text-2xl font-bold text-[#d4c5a9] mb-1 font-decorative">Payment Details</h2>
            <p className="text-[#8b7355]">Complete your payment to purchase the pass</p>
          </div>

          {/* Order Summary */}
          <Card className="p-4 bg-[rgba(201,162,39,0.05)] border border-[#c9a227]/30">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-[#8b7355]">Pass</span>
                <span className="font-semibold text-[#d4c5a9]">
                  {selectedPass && getPassLabel(selectedPass)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8b7355]">Category</span>
                <span className="font-semibold text-[#d4c5a9]">{selectedPass?.category}</span>
              </div>
              {selectedPass?.duration === "OneDay" && selectedDate && (
                <div className="flex justify-between">
                  <span className="text-[#8b7355]">Date</span>
                  <span className="font-semibold text-[#d4c5a9]">
                    {new Date(selectedDate).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-[#c9a227]/30">
                <div className="flex justify-between text-lg">
                  <span className="font-semibold text-[#d4c5a9]">Total Amount</span>
                  <span className="font-bold text-[#c9a227]">₹{selectedPass?.price}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Date Selection for OneDay passes */}
          {selectedPass?.duration === "OneDay" && (
            <div>
              <label className="text-sm font-medium text-[#d4c5a9] mb-2 block">
                Select Pass Date *
              </label>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  type="button"
                  variant={selectedDate === "2025-03-02" ? "default" : "outline"}
                  className={selectedDate === "2025-03-02" ? "bg-[#c9a227] text-[#0d1321] hover:bg-[#d4af37]" : "border-[#c9a227] text-[#d4c5a9] hover:bg-[#c9a227]/10 bg-transparent"}
                  onClick={() => setSelectedDate("2025-03-02")}
                >
                  March 2, 2025
                </Button>
                <Button
                  type="button"
                  variant={selectedDate === "2025-03-03" ? "default" : "outline"}
                  className={selectedDate === "2025-03-03" ? "bg-[#c9a227] text-[#0d1321] hover:bg-[#d4af37]" : "border-[#c9a227] text-[#d4c5a9] hover:bg-[#c9a227]/10 bg-transparent"}
                  onClick={() => setSelectedDate("2025-03-03")}
                >
                  March 3, 2025
                </Button>
              </div>
              <p className="text-xs text-[#8b7355] mt-2">
                Your pass will be valid for the selected date only
              </p>
            </div>
          )}

          {/* Payment Form */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-[#d4c5a9] mb-2 block">Card Number</label>
              <Input
                placeholder="1234 5678 9012 3456"
                value={paymentData.cardNumber}
                onChange={(e) => handlePaymentChange("cardNumber", e.target.value)}
                maxLength={19}
                className="bg-[rgba(13,19,33,0.5)] border-[#c9a227]/30 focus:border-[#c9a227] text-[#d4c5a9] placeholder:text-[#8b7355]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-[#d4c5a9] mb-2 block">Expiry</label>
                <Input
                  placeholder="MM/YY"
                  value={paymentData.expiry}
                  onChange={(e) => handlePaymentChange("expiry", e.target.value)}
                  maxLength={5}
                  className="bg-[rgba(13,19,33,0.5)] border-[#c9a227]/30 focus:border-[#c9a227] text-[#d4c5a9] placeholder:text-[#8b7355]"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-[#d4c5a9] mb-2 block">CVV</label>
                <Input
                  placeholder="123"
                  value={paymentData.cvv}
                  onChange={(e) => handlePaymentChange("cvv", e.target.value)}
                  maxLength={3}
                  type="password"
                  className="bg-[rgba(13,19,33,0.5)] border-[#c9a227]/30 focus:border-[#c9a227] text-[#d4c5a9] placeholder:text-[#8b7355]"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-4">
            <Button onClick={() => setStep("select")} variant="outline" className="flex-1 border-[#c9a227] text-[#d4c5a9] hover:bg-[#c9a227]/10 bg-transparent">
              Back
            </Button>
            <Button
              onClick={handlePurchase}
              disabled={loading}
              className="flex-1 bg-[#c9a227] hover:bg-[#d4af37] text-[#0d1321] font-bold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pay ₹{selectedPass?.price}
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 py-12 px-4">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-bold text-[#c9a227] font-decorative tracking-wider drop-shadow-md">Purchase Your Pass</h1>
        <p className="text-[#d4c5a9] text-xl font-serif italic">
          "Unlock the magic of Udhayam 2k26"
        </p>
      </div>

      <div className="grid grid-cols-1 gap-12 max-w-4xl mx-auto">
        {passOptions.map((pass, index) => (
          <div
            key={index}
            className="group relative w-full aspect-[21/9] bg-[rgba(13,19,33,0.8)] rounded-sm shadow-[0_0_30px_rgba(201,162,39,0.1)] overflow-hidden cursor-pointer transform hover:scale-[1.01] transition-transform duration-300 backdrop-blur-sm"
            onClick={() => handleSelectPass(pass)}
          >
            {/* Main Border Container */}
            <div className="absolute inset-2 border-2 border-[#c9a227] rounded-sm pointer-events-none z-20"></div>

            <div className="flex h-full">
              {/* Left Stub Section */}
              <div className="w-[15%] h-full bg-[#0d1321] border-r-2 border-dashed border-[#c9a227] relative flex items-center justify-center overflow-hidden">
                {/* Vertical Text */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="whitespace-nowrap -rotate-90 text-[10px] md:text-sm font-bold tracking-[0.2em] text-[#c9a227] uppercase">
                    Admits One • {pass.passType} Access
                  </span>
                </div>
              </div>

              {/* Main Ticket Section */}
              <div className="flex-1 relative p-6 md:p-8 flex flex-col items-center justify-center text-center">

                {/* Top Corner Stars */}
                <div className="absolute top-4 left-4 text-[#c9a227]">✦</div>
                <div className="absolute top-8 left-12 text-[#c9a227] text-xs">✦</div>
                <div className="absolute top-4 right-4 text-[#c9a227]">✦</div>

                <h3 className="text-[#8b7355] font-serif italic text-sm md:text-lg tracking-widest mb-2 font-medium">
                  YOU'RE INVITED TO THE...
                </h3>

                <h1 className="text-4xl md:text-7xl font-bold text-[#d4c5a9] font-decorative tracking-wide mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  KIT UDHAYAM 2K26
                </h1>

                <h2 className="text-2xl md:text-4xl font-bold text-[#c9a227] font-decorative tracking-widest uppercase mb-4 drop-shadow-md">
                  {pass.passType} PASS
                </h2>

                <div className="w-16 h-1 bg-[#c9a227] mb-4"></div>

                <p className="text-[#d4c5a9] font-bold text-xs md:text-sm tracking-widest uppercase max-w-lg">
                  VALID FOR {pass.category} • {pass.duration === "OneDay" ? "1 DAY ACCESS" : "2 DAYS ACCESS"} • CULTURAL EVENTS
                </p>

                {/* Price Tag */}
                <div className="absolute bottom-6 right-8">
                  <span className="text-3xl font-bold text-[#c9a227] font-decorative">₹{pass.price}</span>
                </div>

                {/* Buy Button Overlay on Hover */}
                <div className="absolute inset-0 bg-[#0d1321]/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-30">
                  <Button className="bg-[#c9a227] text-[#0d1321] hover:bg-[#d4af37] text-xl px-12 py-6 rounded-none font-decorative font-bold tracking-wider">
                    CLAIM YOUR {pass.passType === "Gold" ? "GOLDEN" : "SILVER"} TICKET
                  </Button>
                </div>
              </div>

              {/* Right QR Section */}
              <div className="w-[18%] h-full border-l-2 border-dashed border-[#c9a227] bg-[#0d1321] relative flex flex-col items-center justify-center p-2">
                <div className="w-16 h-16 md:w-24 md:h-24 bg-white p-1 border border-[#c9a227] mb-2">
                  {/* Placeholder QR */}
                  <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=KIT-UDHAYAM-2K26" alt="QR" className="w-full h-full opacity-90" />
                </div>

                {/* Priority Entry Arrow */}
                <div className="relative mt-2">
                  <div className="absolute -left-8 -top-8 w-8 h-8 border-b border-l border-[#c9a227] rounded-bl-xl"></div>
                  <span className="text-[0.6rem] md:text-[0.7rem] font-bold text-[#d4c5a9] text-center leading-tight">
                    PRIORITY<br />ENTRY
                  </span>
                </div>
              </div>
            </div>

            {/* Cutout Circles */}
            <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#000000] rounded-full z-10 box-border border-r-2 border-[#c9a227]"></div>
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#000000] rounded-full z-10 box-border border-l-2 border-[#c9a227]"></div>
          </div>
        ))}
      </div>
    </div>
  )
}




