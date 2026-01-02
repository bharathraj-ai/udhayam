import type { Metadata } from "next"
import { RegistrationSuccess } from "@/components/portals/user/registration-success"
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
      },
    })

    if (!event) {
      return {
        title: "Registration Successful | KIT Udhayam 2025",
        description: "Your registration has been confirmed! Check your email for event details.",
        robots: {
          index: false,
          follow: false,
        },
      }
    }

    return {
      title: `Registration Confirmed for ${event.name} | KIT Udhayam 2025`,
      description: `Your registration for ${event.name} has been confirmed! Check your email for QR code and event details.`,
      openGraph: {
        title: `Registration Confirmed | KIT Udhayam 2025`,
        description: `Successfully registered for ${event.name}`,
        url: `${seoConfig.baseUrl}/public/registration-success/${eventId}`,
        siteName: seoConfig.siteName,
        images: [
          {
            url: seoConfig.ogImage,
            width: 1200,
            height: 630,
            alt: "Registration Successful",
          },
        ],
        type: "website",
      },
      robots: {
        index: false,
        follow: false,
      },
    }
  } catch {
    return {
      title: "Registration Successful | KIT Udhayam 2025",
      description: "Your registration has been confirmed",
      robots: {
        index: false,
        follow: false,
      },
    }
  }
}

export default async function RegistrationSuccessPage({ params }: Props) {
  const { eventId } = await params
  
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <RegistrationSuccess eventId={eventId} />
    </div>
  )
}

