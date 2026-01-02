import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Admin Portal | KIT Udhayam 2025",
  description: "Admin portal for managing events, coordinators, and fest operations at KIT Udhayam 2025",
  robots: {
    index: false,
    follow: false,
  },
}

export default function AdminPortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
