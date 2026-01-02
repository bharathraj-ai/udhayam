import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Portal Login | KIT Udhayam 2025",
  description: "Login to access the KIT Udhayam 2025 portal",
  robots: {
    index: false,
    follow: false,
  },
}

export default function PortalLoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
