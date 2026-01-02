import type { Metadata } from "next"
import { RegistrationForm } from "@/components/portals/user/registration-form"
import { Navigation } from "@/components/navigation"
import { prisma } from "@/lib/prisma"
import { seoConfig } from "@/lib/seo"

type Props = {
  params: Promise<{ eventId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { eventId } = await params
  
  try {
    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) },
      select: {
        name: true,
        description: true,
        category: true,
        heroImage: true,
        image: true,
      },
    })

    if (!event) {
      return {
        title: "Event Registration | KIT Udhayam 2025",
        description: "Register for KIT Udhayam 2025 events and be part of Coimbatore's biggest college fest!",
        robots: {
          index: false,
          follow: true,
        },
      }
    }

    const eventImage = event.heroImage || event.image || seoConfig.ogImage
    const eventDescription = event.description?.slice(0, 160) || `Register for ${event.name} at KIT Udhayam 2025`

    return {
      title: `Register for ${event.name} | ${event.category} | KIT Udhayam 2025`,
      description: `${eventDescription}. Secure your spot now!`,
      keywords: [
        event.name,
        `${event.name} registration`,
        event.category,
        "event registration",
        "KIT Udhayam",
        "college fest registration",
        "Coimbatore events",
      ],
      openGraph: {
        title: `Register for ${event.name} | KIT Udhayam 2025`,
        description: eventDescription,
        url: `${seoConfig.baseUrl}/public/register/${eventId}`,
        siteName: seoConfig.siteName,
        images: [
          {
            url: eventImage,
            width: 1200,
            height: 630,
            alt: `Register for ${event.name}`,
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: `Register for ${event.name} | KIT Udhayam 2025`,
        description: eventDescription,
        images: [eventImage],
      },
      alternates: {
        canonical: `${seoConfig.baseUrl}/public/register/${eventId}`,
      },
      robots: {
        index: false,
        follow: true,
      },
    }
  } catch {
    return {
      title: "Event Registration | KIT Udhayam 2025",
      description: "Register for KIT Udhayam 2025 events",
      robots: {
        index: false,
        follow: true,
      },
    }
  }
}

export default async function RegistrationPage({ params }: Props) {
  const { eventId } = await params
  
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="flex-1 py-12 px-4 md:px-8 lg:px-12">
        <RegistrationForm eventId={eventId} />
      </main>
    </div>
  )
}

