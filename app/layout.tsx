import type React from "react"
import type { Metadata, Viewport } from "next"

import "./globals.css"

import { Geist as V0_Font_Geist, Geist_Mono as V0_Font_Geist_Mono, Source_Serif_4 as V0_Font_Source_Serif_4 } from 'next/font/google'
import { Providers } from "@/components/providers"
import { PWARegister } from "@/components/pwa/pwa-register"
import { PWAInstallPrompt } from "@/components/pwa/pwa-install-prompt"
import { Suspense } from "react"
import { MobileBottomNav } from "@/components/portals/public/mobile-bottom-nav"
import { OrganizationJsonLd, WebsiteJsonLd } from "@/components/seo/json-ld"
import { defaultViewport, seoConfig, seoKeywords } from "@/lib/seo"

// Initialize fonts
const geist = V0_Font_Geist({ subsets: ['latin'], variable: '--font-geist', weight: ["100","200","300","400","500","600","700","800","900"] })
const geistMono = V0_Font_Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', weight: ["100","200","300","400","500","600","700","800","900"] })
const sourceSerif = V0_Font_Source_Serif_4({ subsets: ['latin'], variable: '--font-source-serif', weight: ["200","300","400","500","600","700","800","900"] })



export const metadata: Metadata = {
  title: {
    default: "KIT Udhayam 2025 | Intercollege Fest - Kalaignar Karunanidhi Institute of Technology, Coimbatore",
    template: "%s | KIT Udhayam - Coimbatore's Premier College Fest"
  },
  description: seoConfig.description,
  keywords: seoKeywords,
  authors: [
    { name: "KIT Udhayam Team" },
    { name: seoConfig.collegeName }
  ],
  creator: seoConfig.siteName,
  publisher: seoConfig.collegeName,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: seoConfig.locale,
    url: seoConfig.baseUrl,
    siteName: seoConfig.siteName,
    title: "KIT Udhayam 2025 | Coimbatore's Premier Intercollege Fest",
    description: seoConfig.description,
    images: [
      {
        url: seoConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "KIT Udhayam 2025 - Intercollege Fest",
        type: "image/png",
      },
      {
        url: seoConfig.ogImage,
        width: 400,
        height: 400,
        alt: "KIT Udhayam 2025 - Logo",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KIT Udhayam 2025 | Intercollege Fest - KIT Coimbatore",
    description: seoConfig.description,
    images: [seoConfig.ogImage],
    creator: seoConfig.twitterHandle,
    site: seoConfig.twitterHandle,
  },
  alternates: {
    canonical: seoConfig.baseUrl,
    languages: {
      "en-IN": seoConfig.baseUrl,
    },
  },
  category: "Education",
  generator: "Next.js",
  applicationName: seoConfig.siteName,
  referrer: "strict-origin-when-cross-origin",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      {
        url: "/favicon.ico?v=2",
        type: "image/x-icon",
        sizes: "any",
      },
      {
        url: `${seoConfig.faviconUrl}?v=2`,
        type: "image/png",
        sizes: "32x32",
      },
      {
        url: `${seoConfig.faviconUrl}?v=2`,
        type: "image/png",
        sizes: "180x180",
      },
      {
        url: `${seoConfig.faviconUrl}?v=2`,
        type: "image/png",
        sizes: "512x512",
      },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: seoConfig.faviconUrl,
  },
}

export const viewport: Viewport = {
  ...defaultViewport,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable} ${sourceSerif.variable}`}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta httpEquiv="x-ua-compatible" content="ie=edge" />
        
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        <link rel="canonical" href={seoConfig.baseUrl} />
        
        <OrganizationJsonLd />
        <WebsiteJsonLd />
      </head>
      <body className={`font-sans antialiased`}>
        <Providers>
          <PWARegister />
          <Suspense fallback={null}>
            <PWAInstallPrompt />
          </Suspense>
          {children}
          <Suspense fallback={null}>
            <MobileBottomNav />
          </Suspense>
        </Providers>
      </body>
    </html>
  )
}
