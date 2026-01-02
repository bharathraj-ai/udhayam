"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { CheckCircle2, User, Smartphone, BookOpen, Zap, Loader2 } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { validateIndianMobile } from "@/lib/validation"

const STEPS = [
  {
    id: 1,
    title: "Welcome to UDHAYAM",
    description: "Let's get you set up",
    icon: Zap,
  },
  {
    id: 2,
    title: "Personal Details",
    description: "Tell us about yourself",
    icon: User,
  },
  {
    id: 3,
    title: "Academic Info",
    description: "Your college details",
    icon: BookOpen,
  },
  {
    id: 4,
    title: "Contact Details",
    description: "How to reach you",
    icon: Smartphone,
  },
  {
    id: 5,
    title: "Confirmation",
    description: "Review your details",
    icon: CheckCircle2,
  },
]

interface FormData {
  fullName: string
  email: string
  collegeCode: string
  collegeName: string
  department: string
  year: string
  mobile: string
}

export function OnboardingForm() {
  const router = useRouter()
  const { user, userData, loading, refreshUserData } = useAuth()
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [mobileError, setMobileError] = useState<string | null>(null)
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    collegeCode: "",
    collegeName: "",
    department: "",
    year: "",
    mobile: "",
  })

  useEffect(() => {
    if (!loading && !user) {
      router.push("/public/auth/login")
    } else if (!loading && user && userData?.isOnboarded) {
      router.push("/portal/user")
    } else if (user) {
      // Pre-fill form with existing data if available, or use Google user data
      setFormData({
        fullName: userData?.fullName || user.displayName || "",
        email: userData?.email || user.email || "",
        collegeCode: userData?.collegeCode || "",
        collegeName: userData?.collegeName || "",
        department: userData?.department || "",
        year: userData?.year || "",
        mobile: userData?.mobile || "",
      })
    }
  }, [user, userData, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  const handleNext = () => {
    // Validate mobile number before proceeding from step 4
    if (step === 4) {
      const validation = validateIndianMobile(formData.mobile)
      if (!validation.isValid) {
        setMobileError(validation.error || "Invalid mobile number")
        return
      }
      setMobileError(null)
    }

    if (step < STEPS.length) {
      setStep(step + 1)
    }
  }

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!user) return

    // Validate mobile number before submitting
    const validation = validateIndianMobile(formData.mobile)
    if (!validation.isValid) {
      setMobileError(validation.error || "Invalid mobile number")
      setStep(4) // Go back to mobile number step
      return
    }

    setSubmitting(true)
    setMobileError(null)
    try {
      const response = await fetch("/api/users/onboard", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          googleId: (user as any).googleId,
          userId: (user as any).id ?? userData?.id,
          fullName: formData.fullName,
          collegeCode: formData.collegeCode,
          collegeName: formData.collegeName,
          department: formData.department,
          year: formData.year,
          mobile: formData.mobile,
        }),
      })

      if (response.ok) {
        await refreshUserData()
        router.push("/portal/user")
      } else {
        const error = await response.json().catch(() => ({}))
        const message =
          error.error ||
          error.message ||
          (response.status === 409 ? "You are already onboarded. Try signing in." : "Failed to complete onboarding.")
        console.error("Error onboarding:", error)
        alert(message)
      }
    } catch (error) {
      console.error("Error submitting onboarding:", error)
      alert("An error occurred. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const isStepComplete = (stepId: number): boolean => {
    switch (stepId) {
      case 1:
        return true
      case 2:
        return formData.fullName.trim() !== "" && formData.email.trim() !== ""
      case 3:
        return formData.collegeName.trim() !== "" && formData.department.trim() !== "" && formData.year !== ""
      case 4:
        const validation = validateIndianMobile(formData.mobile)
        return validation.isValid
      case 5:
        return true
      default:
        return false
    }
  }

  const canProceed = isStepComplete(step)

  return (
    <div className="space-y-8">
      {/* Progress Bar */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-[#c9a227]">
            Step {step} of {STEPS.length}
          </span>
          <span className="text-sm font-medium text-[#c9a227]">{Math.round((step / STEPS.length) * 100)}%</span>
        </div>
        <div className="w-full bg-[rgba(13,19,33,0.5)] rounded-full h-2 border border-[rgba(201,162,39,0.2)]">
          <div
            className="bg-[#c9a227] h-2 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(201,162,39,0.5)]"
            style={{ width: `${(step / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Indicator */}
      <div className="flex justify-between mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, index) => {
          const StepIcon = s.icon
          const isActive = s.id === step
          const isComplete = s.id < step
          return (
            <button
              key={s.id}
              onClick={() => s.id < step && setStep(s.id)}
              className="flex flex-col items-center gap-2 flex-shrink-0 min-w-fit"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isActive
                  ? "bg-[#c9a227] text-black ring-2 ring-[#d4af37] shadow-[0_0_15px_rgba(201,162,39,0.4)]"
                  : isComplete
                    ? "bg-green-600 text-white"
                    : "bg-[rgba(13,19,33,0.5)] text-[#8b7355] border border-[rgba(201,162,39,0.2)]"
                  }`}
              >
                {isComplete ? <CheckCircle2 className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
              </div>
              <span
                className={`text-xs font-medium text-center hidden sm:block ${isActive ? "text-[#c9a227]" : "text-[#8b7355]"
                  }`}
              >
                {s.title}
              </span>
            </button>
          )
        })}
      </div>

      {/* Form Content */}
      <Card className="p-8 backdrop-blur-md bg-[rgba(13,19,33,0.7)] border border-[rgba(201,162,39,0.2)]">
        {step === 1 && <StepWelcome />}
        {step === 2 && <StepPersonalDetails data={formData} onChange={handleInputChange} />}
        {step === 3 && <StepAcademicInfo data={formData} onChange={handleInputChange} />}
        {step === 4 && (
          <StepContactDetails
            data={formData}
            onChange={handleInputChange}
            mobileError={mobileError}
            onMobileErrorChange={setMobileError}
          />
        )}
        {step === 5 && <StepConfirmation data={formData} />}

        {/* Navigation Buttons */}
        <div className="flex gap-4 mt-8 pt-8 border-t border-border">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={step === 1}
            className={`flex-1 bg-transparent border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227] hover:text-black transition-all ${step === 1 ? 'opacity-50 cursor-not-allowed' : 'opacity-100'}`}
          >
            Previous
          </Button>
          {step === STEPS.length ? (
            <Button
              onClick={handleSubmit}
              disabled={!canProceed || submitting}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Complete Setup"
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!canProceed}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Next
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

function StepWelcome() {
  return (
    <div className="space-y-6 py-8">
      <div>
        <h2 className="text-2xl font-bold text-[#c9a227] mb-2 tracking-wide">Welcome to UDHAYAM</h2>
        <p className="text-[#8b7355]">
          Join thousands of students participating in India's premier intercollege fest. Let's get you started!
        </p>
      </div>
      <div className="space-y-4">
        <div className="flex gap-3 items-start">
          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
          <div>
            <p className="font-semibold text-[#c9a227]">Explore Events</p>
            <p className="text-sm text-[#8b7355]">
              Browse and discover amazing cultural, technical, and sports events
            </p>
          </div>
        </div>
        <div className="flex gap-3 items-start">
          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
          <div>
            <p className="font-semibold text-[#c9a227]">Easy Registration</p>
            <p className="text-sm text-[#8b7355]">Register for events with just a few clicks</p>
          </div>
        </div>
        <div className="flex gap-3 items-start">
          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
          <div>
            <p className="font-semibold text-[#c9a227]">Get Digital Pass</p>
            <p className="text-sm text-[#8b7355]">Receive a unique digital pass for event entry</p>
          </div>
        </div>
      </div>
    </div>
  )
}

interface StepProps {
  data: FormData
  onChange: (field: keyof FormData, value: string) => void
  mobileError?: string | null
  onMobileErrorChange?: (error: string | null) => void
}

function StepPersonalDetails({ data, onChange }: StepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Personal Details</h2>
        <p className="text-muted-foreground">Tell us about yourself</p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#c9a227] mb-2">Full Name</label>
          <Input
            placeholder="Enter your full name"
            value={data.fullName}
            onChange={(e) => onChange("fullName", e.target.value)}
            className="w-full bg-[rgba(13,19,33,0.5)] border-[rgba(201,162,39,0.2)] text-[#d4c5a9] focus:ring-[#c9a227] placeholder:text-gray-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#c9a227] mb-2">Email Address</label>
          <Input
            type="email"
            placeholder="your.email@example.com"
            value={data.email}
            onChange={(e) => onChange("email", e.target.value)}
            className="w-full bg-[rgba(13,19,33,0.3)] border-[rgba(201,162,39,0.1)] text-[#8b7355] cursor-not-allowed"
            disabled
          />
          <p className="text-xs text-[#8b7355] mt-1">Email is set from your Google account</p>
        </div>
      </div>
    </div>
  )
}

function StepAcademicInfo({ data, onChange }: StepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#c9a227] mb-2 tracking-wide">Academic Information</h2>
        <p className="text-[#8b7355]">Your college details</p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#c9a227] mb-2">College Name</label>
          <Input
            placeholder="Your college name"
            value={data.collegeName}
            onChange={(e) => onChange("collegeName", e.target.value)}
            className="w-full bg-[rgba(13,19,33,0.5)] border-[rgba(201,162,39,0.2)] text-[#d4c5a9] focus:ring-[#c9a227] placeholder:text-gray-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#c9a227] mb-2">College Code</label>
          <Input
            placeholder="e.g., IIT-D, DU-001"
            value={data.collegeCode}
            onChange={(e) => onChange("collegeCode", e.target.value)}
            className="w-full bg-[rgba(13,19,33,0.5)] border-[rgba(201,162,39,0.2)] text-[#d4c5a9] focus:ring-[#c9a227] placeholder:text-gray-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#c9a227] mb-2">Department</label>
          <select
            value={data.department}
            onChange={(e) => onChange("department", e.target.value)}
            className="w-full px-3 py-2 bg-[rgba(13,19,33,0.5)] border border-[rgba(201,162,39,0.2)] rounded-lg text-[#d4c5a9] focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
          >
            <option value="" className="bg-[#0d1321]">Select Department</option>
            <option value="CSE" className="bg-[#0d1321]">Computer Science & Engineering</option>
            <option value="ECE" className="bg-[#0d1321]">Electronics & Communication</option>
            <option value="ME" className="bg-[#0d1321]">Mechanical Engineering</option>
            <option value="CIVIL" className="bg-[#0d1321]">Civil Engineering</option>
            <option value="BBA" className="bg-[#0d1321]">BBA</option>
            <option value="BSC" className="bg-[#0d1321]">B.Sc</option>
            <option value="BA" className="bg-[#0d1321]">B.A</option>
            <option value="OTHER" className="bg-[#0d1321]">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#c9a227] mb-2">Year of Study</label>
          <select
            value={data.year}
            onChange={(e) => onChange("year", e.target.value)}
            className="w-full px-3 py-2 bg-[rgba(13,19,33,0.5)] border border-[rgba(201,162,39,0.2)] rounded-lg text-[#d4c5a9] focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
          >
            <option value="" className="bg-[#0d1321]">Select Year</option>
            <option value="1" className="bg-[#0d1321]">1st Year</option>
            <option value="2" className="bg-[#0d1321]">2nd Year</option>
            <option value="3" className="bg-[#0d1321]">3rd Year</option>
            <option value="4" className="bg-[#0d1321]">4th Year</option>
          </select>
        </div>
      </div>
    </div>
  )
}

function StepContactDetails({ data, onChange, mobileError, onMobileErrorChange }: StepProps) {
  const [localMobileError, setLocalMobileError] = useState<string | null>(null)
  const displayError = mobileError || localMobileError

  const handleMobileChange = (value: string) => {
    // Only allow digits and limit to 10
    const cleaned = value.replace(/\D/g, "").slice(0, 10)
    onChange("mobile", cleaned)

    // Validate on change (but only show error after user has typed something)
    if (cleaned.length > 0) {
      const validation = validateIndianMobile(cleaned)
      const error = validation.isValid ? null : validation.error || null
      setLocalMobileError(error)
      if (onMobileErrorChange) {
        onMobileErrorChange(error)
      }
    } else {
      setLocalMobileError(null)
      if (onMobileErrorChange) {
        onMobileErrorChange(null)
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#c9a227] mb-2 tracking-wide">Contact Details</h2>
        <p className="text-[#8b7355]">How to reach you</p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#c9a227] mb-2">Mobile Number</label>
          <div className="flex gap-2">
            <div className="px-3 py-2 bg-[rgba(13,19,33,0.5)] border border-[rgba(201,162,39,0.2)] rounded-lg text-[#8b7355] font-medium">+91</div>
            <div className="flex-1">
              <Input
                placeholder="10-digit mobile number"
                value={data.mobile}
                onChange={(e) => handleMobileChange(e.target.value)}
                maxLength={10}
                className={`bg-[rgba(13,19,33,0.5)] border-[rgba(201,162,39,0.2)] text-[#d4c5a9] focus:ring-[#c9a227] placeholder:text-gray-600 ${displayError ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""}`}
                type="tel"
              />
              {displayError && (
                <p className="text-xs text-red-600 mt-1">{displayError}</p>
              )}
              {!displayError && data.mobile.length === 10 && (
                <p className="text-xs text-green-600 mt-1">✓ Valid mobile number</p>
              )}
            </div>
          </div>
        </div>
        <p className="text-xs text-[#8b7355] mt-2">Used for event updates and verification</p>
      </div>
    </div>
  )
}

interface ConfirmationProps {
  data: FormData
}

function StepConfirmation({ data }: ConfirmationProps) {
  return (
    <div className="space-y-6 py-4">
      <div>
        <h2 className="text-2xl font-bold text-[#c9a227] mb-2 tracking-wide">Review Your Information</h2>
        <p className="text-[#8b7355]">Please verify your details before completing</p>
      </div>
      <div className="space-y-4">
        <div className="bg-[rgba(13,19,33,0.5)] border border-[rgba(201,162,39,0.2)] rounded-lg p-4">
          <h3 className="font-semibold text-[#c9a227] mb-3">Personal Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#8b7355]">Full Name:</span>
              <span className="font-medium text-[#d4c5a9]">{data.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8b7355]">Email:</span>
              <span className="font-medium text-[#d4c5a9]">{data.email}</span>
            </div>
          </div>
        </div>
        <div className="bg-[rgba(13,19,33,0.5)] border border-[rgba(201,162,39,0.2)] rounded-lg p-4">
          <h3 className="font-semibold text-[#c9a227] mb-3">Academic Information</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#8b7355]">College:</span>
              <span className="font-medium text-[#d4c5a9]">{data.collegeName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8b7355]">Department:</span>
              <span className="font-medium text-[#d4c5a9]">{data.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8b7355]">Year:</span>
              <span className="font-medium text-[#d4c5a9]">{data.year}</span>
            </div>
          </div>
        </div>
        <div className="bg-[rgba(13,19,33,0.5)] border border-[rgba(201,162,39,0.2)] rounded-lg p-4">
          <h3 className="font-semibold text-[#c9a227] mb-3">Contact Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#8b7355]">Mobile:</span>
              <span className="font-medium text-[#d4c5a9]">+91-{data.mobile}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
