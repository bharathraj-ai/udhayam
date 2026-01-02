import Link from "next/link"
import { MailIcon, PhoneIcon, LocationIcon } from "@/lib/svg-icons"

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-card border-t border-border">
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 pb-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <h3 className="font-bold text-lg text-blue-600">UDHAYAM</h3>
            <p className="text-muted-foreground text-sm">India's premier intercollege fest</p>
            <p className="text-muted-foreground text-xs">
              Organized by KIT - Kalaignarkarunanidhi Institute of Technology
            </p>
            <p className="text-muted-foreground text-xs">
              Developed by{" "}
              <span className="font-semibold text-blue-600">
                Dinesh S, Steepan P, Dharaneesh S K
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <Link href="/public?page=events" className="hover:text-foreground transition-colors">Events</Link>
            <Link href="/public?page=about" className="hover:text-foreground transition-colors">About</Link>
            <Link href="/public?page=home" className="hover:text-foreground transition-colors">Rules</Link>
            <span className="hidden md:inline text-border">|</span>
            <Link href="/public?page=home" className="hover:text-foreground transition-colors">FAQ</Link>
            <Link href="/public?page=contact" className="hover:text-foreground transition-colors">Contact</Link>
            <Link href="/public?page=home" className="hover:text-foreground transition-colors">Privacy</Link>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><MailIcon className="h-4 w-4" /> support@udhayam.com</span>
            <span className="flex items-center gap-2"><PhoneIcon className="h-4 w-4" /> +91-XXXX-XXXX</span>
            <span className="flex items-center gap-2">
              <LocationIcon className="h-4 w-4" /> KIT - Kalaignarkarunanidhi Institute of Technology
            </span>
          </div>
        </div>

        <div className="border-t border-border pt-4 mt-6">
          <p className="text-center text-muted-foreground text-xs md:text-sm">
            © {currentYear} UDHAYAM. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
