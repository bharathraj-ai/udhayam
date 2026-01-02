import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "User Portal | KIT Udhayam 2025",
  description: "User portal for managing your event registrations, profile, and gate pass at KIT Udhayam 2025",
  robots: {
    index: false,
    follow: false,
  },
}

export default function UserPortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
