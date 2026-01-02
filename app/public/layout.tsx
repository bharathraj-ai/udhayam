import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "KIT Udhayam 2025 | Intercollege Fest - Coimbatore",
  description: "Experience the biggest intercollege fest at KIT Coimbatore! Technical events, cultural programs, hackathons, competitions & more. Register now for KIT Udhayam 2025!",
  alternates: {
    canonical: "https://kitudhayam.in/public",
  },
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
