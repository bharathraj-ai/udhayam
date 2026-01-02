import type { Metadata } from "next"
import { PassPurchase } from "@/components/portals/public/pass-purchase"
import Navbar from "@/components/home-page-ui/Navbar"
import { Footer } from "@/components/footer"
import { seoConfig } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Purchase Fest Passes | KIT Udhayam 2025",
  description: "Buy KIT Udhayam 2025 fest passes and get access to all events. Choose from single-day or full fest passes. Secure your entry to Coimbatore's biggest college fest!",
  keywords: [
    "fest pass",
    "KIT Udhayam pass",
    "buy fest pass",
    "college fest pass",
    "event pass",
    "Coimbatore fest pass",
    "student pass",
    "festival tickets",
    "KIT Udhayam tickets",
  ],
  openGraph: {
    title: "Purchase Fest Passes | KIT Udhayam 2025",
    description: "Buy passes for KIT Udhayam 2025! Get access to all events with single-day or full fest passes.",
    url: `${seoConfig.baseUrl}/public/passes`,
    siteName: seoConfig.siteName,
    images: [
      {
        url: seoConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "KIT Udhayam 2025 - Purchase Fest Passes",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Purchase Fest Passes | KIT Udhayam 2025",
    description: "Buy passes for KIT Udhayam 2025! Get access to all events with single-day or full fest passes.",
    images: [seoConfig.ogImage],
  },
  alternates: {
    canonical: `${seoConfig.baseUrl}/public/passes`,
  },
  robots: {
    index: true,
    follow: true,
  },
}

import { BackgroundMagic } from "@/components/ui/background-magic"
import AnimatedStars from "@/components/home-page-ui/AnimatedStars"
import MagicalCursor from "@/components/home-page-ui/MagicalCursor"

import { LoadingProvider } from "@/contexts/LoadingContext"

export default function PassesPage() {
  return (
    <LoadingProvider initialLoading={false}>
      <div className="min-h-screen relative overflow-hidden">
        <BackgroundMagic />
        <AnimatedStars />
        <MagicalCursor />
        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-1 py-12 px-4 md:px-8 lg:px-12">
            <PassPurchase />
          </main>
          <Footer />
        </div>
      </div>
    </LoadingProvider>
  )
}






