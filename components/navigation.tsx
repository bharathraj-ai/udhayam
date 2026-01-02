"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { MenuIcon, CloseIcon } from "@/lib/svg-icons"
import { useAuth } from "@/contexts/AuthContext"
import { LogOut, User, Settings, ChevronDown } from "lucide-react"
import type { PublicPage } from "@/app/public/page"

interface NavigationProps {
  onPublicPageChange?: (page: PublicPage) => void
  activePublicPage?: PublicPage
}

export function Navigation({ onPublicPageChange, activePublicPage }: NavigationProps = {}) {
  const [isOpen, setIsOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const { user, userData, logout } = useAuth()
  const isPublicPortal = pathname?.startsWith("/public")

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false)
      }
    }

    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isProfileOpen])

  const navLinks: Array<{ label: string; href: string; page: PublicPage }> = [
    { label: "Home", href: "/public", page: "home" },
    { label: "Events", href: "/public", page: "events" },
    { label: "About", href: "/public", page: "about" },
    { label: "Contact", href: "/public", page: "contact" },
  ]

  const handleNavClick = (e: React.MouseEvent, page: PublicPage) => {
    if (isPublicPortal && onPublicPageChange) {
      e.preventDefault()
      onPublicPageChange(page)
      setIsOpen(false)
    } else {
      // Navigate to public portal - the page will be set via URL or state
      e.preventDefault()
      router.push(`/public?page=${page}`)
      setIsOpen(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/public")
      setIsOpen(false)
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
        <div className="flex items-center h-16">
          {/* Logo (left-aligned) */}
          <Link href="/public?page=home" className="flex items-center gap-2 order-1 mr-auto">
            <Image
              src="https://res.cloudinary.com/dicccbpll/image/upload/v1765427927/udhayam/images/public/udhayam-logo.avif"
              alt="UDHAYAM Logo"
              width={300}
              height={90}
              className="h-20 w-auto object-contain"
              priority
            />
          </Link>

          {/* Desktop Navigation - Centered */}
          <div className="hidden md:flex items-center gap-8 flex-1 justify-center order-2">
            {navLinks.map((link) => {
              const isActive = isPublicPortal && activePublicPage === link.page
              return (
                <button
                  key={link.page}
                  onClick={(e) => handleNavClick(e, link.page)}
                  className={`text-foreground hover:text-blue-600 transition-colors font-medium ${isActive ? "text-blue-600 font-semibold" : ""
                    }`}
                >
                  {link.label}
                </button>
              )
            })}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3 order-3">
            {user ? (
              <>
                {userData?.isOnboarded && (
                  <Link href="/portal/user">
                    <Button variant="outline" className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Dashboard
                    </Button>
                  </Link>
                )}
                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                  >
                    {/* Default dummy logo for every user */}
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                      {user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
                    </div>
                    <span className="text-sm font-medium text-foreground hidden lg:block">
                      {user.displayName || user.email}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-foreground transition-transform ${isProfileOpen ? "rotate-180" : ""}`} />
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-background border border-border rounded-lg shadow-lg z-50">
                      <div className="py-1">
                        <button
                          onClick={() => {
                            router.push("/portal/user?page=profile")
                            setIsProfileOpen(false)
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors text-left"
                        >
                          <Settings className="w-4 h-4" />
                          Edit Profile
                        </button>
                        <button
                          onClick={() => {
                            handleLogout()
                            setIsProfileOpen(false)
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/public/auth/login">
                  <Button variant="outline">Sign In</Button>
                </Link>
                <Link href="/public/auth/login">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu hidden (bottom nav covers mobile) */}
          <button className="hidden md:hidden order-4" aria-label="Toggle menu">
            <MenuIcon />
          </button>
        </div>

        {/* Mobile Navigation */}
        {/* Mobile drawer navigation removed to avoid duplicate nav (bottom nav handles mobile) */}
      </div>
    </nav>
  )
}
