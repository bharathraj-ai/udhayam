import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Coordinator Portal | KIT Udhayam 2025",
  description: "Coordinator portal for event management, QR verification, and attendance tracking at KIT Udhayam 2025",
  robots: {
    index: false,
    follow: false,
  },
}

export default function CoordinatorPortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
