import type { Metadata } from "next"
import { EventDetails } from "@/components/portals/public/event-details"
import Navbar from "@/components/home-page-ui/Navbar"
import { Footer } from "@/components/footer"
import { getCachedEvent } from "@/lib/server-cache"
import { EventJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld"
import "../../imported-home/home-globals.css"

export const revalidate = 300
export const dynamic = 'force-static'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://kitudhayam.in'

  try {
    const event = await getCachedEvent(parseInt(id))

    if (!event) {
      return {
        title: "Event Not Found",
        description: "The requested event could not be found.",
      }
    }

    const eventImage = event.heroImage || event.image || `${baseUrl}/og-image.png`
    const eventDescription = event.description?.slice(0, 160) || `Join ${event.name} at KIT Udhayam 2025`

    return {
      title: `${event.name} | ${event.category} Event`,
      description: eventDescription,
      keywords: [
        event.name,
        event.category,
        "KIT Udhayam",
        "college fest",
        "Coimbatore",
        event.location || "KIT",
      ].join(", "),
      openGraph: {
        title: `${event.name} - KIT Udhayam 2025`,
        description: eventDescription,
        url: `${baseUrl}/public/events/${id}`,
        siteName: "KIT Udhayam",
        images: [
          {
            url: eventImage,
            width: 1200,
            height: 630,
            alt: event.name,
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: `${event.name} - KIT Udhayam 2025`,
        description: eventDescription,
        images: [eventImage],
      },
      alternates: {
        canonical: `${baseUrl}/public/events/${id}`,
      },
    }
  } catch {
    return {
      title: "Event Details - KIT Udhayam",
      description: "View event details and register for KIT Udhayam 2025",
    }
  }
}

export default async function EventDetailsPage({ params }: Props) {
  const { id } = await params
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://kitudhayam.in'

  let eventData = null
  try {
    eventData = await getCachedEvent(parseInt(id))
  } catch {

  }

  return (
    <div className="magical-bg min-h-screen relative flex flex-col">
      <div className="relative z-10 flex flex-col min-h-screen">
        {eventData && (
          <>
            <EventJsonLd
              name={eventData.name}
              description={eventData.description || ""}
              startDate={eventData.date || new Date().toISOString()}
              location={eventData.location || undefined}
              image={eventData.heroImage || eventData.image || undefined}
              url={`${baseUrl}/public/events/${id}`}
              price={eventData.fee ? Number(eventData.fee) : undefined}
            />
            <BreadcrumbJsonLd
              items={[
                { name: "Home", url: baseUrl },
                { name: "Events", url: `${baseUrl}/public?page=events` },
                { name: eventData.name, url: `${baseUrl}/public/events/${id}` },
              ]}
            />
          </>
        )}
        <Navbar />
        <EventDetails eventId={id} />
        <Footer />
      </div>
    </div>
  )
}

