"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLoading } from "@/contexts/LoadingContext";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import Image from "next/image"; // Import Image for avatar if needed

const navItems = [
  { label: "Home", href: "/public?skipIntro=true" },
  { label: "Events", href: "/public/events" },
  { label: "Departments", href: "/public/departments" },
  { label: "Schedule", href: "/public/schedule" },
  { label: "Contact", href: "/public/contact" },
];

export default function Navbar() {
  const { isLoading } = useLoading();
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname();
  // Check if pathname is an auth page to handle showing/hiding navbar elements
  const isAuthPage = pathname?.startsWith("/signin") || pathname?.startsWith("/signup") || pathname?.startsWith("/public/auth");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    // Prevent body scroll when menu is open
    document.body.style.overflow = !isMenuOpen ? "hidden" : "";
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    document.body.style.overflow = "";
  };

  const handleLogout = async () => {
    try {
      await logout();
      setIsProfileOpen(false);
      closeMenu();
      router.push("/public?skipIntro=true");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const getInitials = (name: string | undefined | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = user?.displayName || user?.email?.split("@")[0] || "User";

  // Hide navbar during loading or on auth pages
  if (isLoading || isAuthPage) return null;

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "navbar-glass py-3" : "bg-transparent py-4"
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Empty spacer for layout balance */}
            <div className="flex-shrink-0 w-10 sm:w-12" />

            {/* Desktop Navigation - Center */}
            <div className="hidden md:flex items-center justify-center flex-1 px-8">
              <div className="flex items-center space-x-8">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="text-[#d4c5a9] hover:text-[#c9a227] transition-colors duration-300 underline-reveal text-sm tracking-widest uppercase"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Desktop Action Buttons - Right */}
            <div className="hidden md:flex items-center space-x-4">
              {authLoading ? (
                <div className="h-9 w-24 bg-[rgba(201,162,39,0.1)] animate-pulse rounded-lg"></div>
              ) : user ? (
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-3 focus:outline-none group"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#c9a227] to-[#8b7355] flex items-center justify-center text-white font-semibold shadow-lg group-hover:shadow-[0_0_15px_rgba(201,162,39,0.5)] transition-all duration-300">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt={displayName} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span>{getInitials(displayName)}</span>
                      )}
                    </div>
                    <span className="text-[#d4c5a9] text-sm font-medium tracking-wide group-hover:text-[#c9a227] transition-colors">
                      {displayName}
                    </span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-4 w-4 text-[#8b7355] transition-transform duration-300 ${isProfileOpen ? "rotate-180" : ""}`}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-3 w-48 rounded-lg bg-[#0d1321] border border-[rgba(201,162,39,0.2)] shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                      <div className="py-1">
                        <a
                          href="/portal/user"
                          className="block px-4 py-2 text-sm text-[#d4c5a9] hover:bg-[rgba(201,162,39,0.1)] hover:text-[#c9a227] transition-colors"
                        >
                          Dashboard
                        </a>
                        <button
                          onClick={handleLogout}
                          className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <a
                    href="/public/auth/login"
                    className="btn-magical text-xs"
                  >
                    Sign in
                  </a>
                  <a
                    href="/public/auth/register"
                    className="btn-magical btn-magical-primary text-xs"
                  >
                    Get Started
                  </a>
                </>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <button
              onClick={toggleMenu}
              className="md:hidden relative w-10 h-10 flex flex-col items-center justify-center space-y-1.5 group"
              aria-label="Toggle menu"
            >
              <span
                className={`w-6 h-0.5 bg-[#c9a227] transition-all duration-300 ${isMenuOpen ? "rotate-45 translate-y-2" : ""
                  }`}
              />
              <span
                className={`w-6 h-0.5 bg-[#c9a227] transition-all duration-300 ${isMenuOpen ? "opacity-0" : ""
                  }`}
              />
              <span
                className={`w-6 h-0.5 bg-[#c9a227] transition-all duration-300 ${isMenuOpen ? "-rotate-45 -translate-y-2" : ""
                  }`}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden mobile-menu-overlay">
          {/* Dark overlay */}
          <div
            className="absolute inset-0 bg-[#050508]/95 backdrop-blur-md"
            onClick={closeMenu}
          />

          {/* Menu Content */}
          <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-gradient-to-b from-[#0d1321] to-[#050508] mobile-menu-content border-l border-[rgba(201,162,39,0.1)]">
            <div className="flex flex-col h-full pt-24 px-8">
              {/* Profile Section for Mobile */}
              {authLoading ? (
                <div className="mb-8 p-4 rounded-lg bg-[rgba(201,162,39,0.05)] border border-[rgba(201,162,39,0.1)] flex items-center gap-4 animate-pulse">
                  <div className="w-12 h-12 rounded-full bg-[rgba(201,162,39,0.2)]"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-[rgba(201,162,39,0.2)] rounded w-3/4"></div>
                    <div className="h-3 bg-[rgba(201,162,39,0.2)] rounded w-1/2"></div>
                  </div>
                </div>
              ) : user && (
                <div className="mb-8 p-4 rounded-lg bg-[rgba(201,162,39,0.05)] border border-[rgba(201,162,39,0.1)] flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#c9a227] to-[#8b7355] flex items-center justify-center text-white font-bold shadow-lg">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={displayName} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <span>{getInitials(displayName)}</span>
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-[#d4c5a9] font-medium truncate">{displayName}</p>
                    <p className="text-[#8b7355] text-xs truncate">{user.email}</p>
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <nav className="flex flex-col space-y-6">
                {navItems.map((item, index) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={closeMenu}
                    className="text-[#d4c5a9] hover:text-[#c9a227] transition-colors duration-300 text-xl tracking-widest uppercase"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {item.label}
                  </a>
                ))}
                {authLoading ? (
                  <div className="h-6 w-32 bg-[rgba(201,162,39,0.1)] animate-pulse rounded"></div>
                ) : user && (
                  <a
                    href="/portal/user"
                    onClick={closeMenu}
                    className="text-[#d4c5a9] hover:text-[#c9a227] transition-colors duration-300 text-xl tracking-widest uppercase"
                  >
                    Dashboard
                  </a>
                )}
              </nav>

              {/* Action Buttons */}
              <div className="mt-auto mb-12 space-y-4">
                {authLoading ? (
                  <div className="w-full h-12 bg-[rgba(201,162,39,0.1)] animate-pulse rounded-lg"></div>
                ) : user ? (
                  <button
                    onClick={handleLogout}
                    className="w-full py-3 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors uppercase tracking-widest text-sm"
                  >
                    Sign Out
                  </button>
                ) : (
                  <>
                    <a
                      href="/public/auth/login"
                      onClick={closeMenu}
                      className="btn-magical block text-center w-full"
                    >
                      Sign in
                    </a>
                    <a
                      href="/public/auth/register"
                      onClick={closeMenu}
                      className="btn-magical btn-magical-primary block text-center w-full"
                    >
                      Get Started
                    </a>
                  </>
                )}
              </div>

              {/* Decorative Elements */}
              <div className="absolute bottom-8 left-8 right-8 border-t border-[rgba(201,162,39,0.1)] pt-4">
                <p className="text-[#8b7355] text-xs tracking-wider text-center">
                  UDHAYAM 2K26
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

