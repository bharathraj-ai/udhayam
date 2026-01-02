import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Super Admin Portal | KIT Udhayam 2025",
  description: "Super admin portal for managing all aspects of KIT Udhayam 2025",
  robots: {
    index: false,
    follow: false,
  },
}

export default function SuperAdminPortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
