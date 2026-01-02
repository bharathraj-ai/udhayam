import { Metadata, Viewport } from 'next'

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://kitudhayam.in'
const baseAppUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://kitudhayamtest.onrender.com'

export const seoConfig = {
  baseUrl,
  baseAppUrl,
  siteName: 'KIT Udhayam',
  description: 'KIT Udhayam 2025 - The biggest intercollege fest at Kalaignar Karunanidhi Institute of Technology (KIT), Coimbatore. Join us for exciting technical, cultural events, competitions, hackathons, and more.',
  locale: 'en_IN',
  twitterHandle: '@kitudhayam',
  instagramHandle: 'kitudhayam',
  collegeName: 'Kalaignar Karunanidhi Institute of Technology',
  location: 'Coimbatore, Tamil Nadu, India',
  ogImage: 'https://res.cloudinary.com/dicccbpll/image/upload/v1765427904/udhayam/images/public/og-image.png',
  faviconUrl: 'https://res.cloudinary.com/dicccbpll/image/upload/v1765427904/udhayam/images/public/favicon.png',
}

export const defaultViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#0f172a',
  viewportFit: 'cover',
}

export function generateBaseMetadata(
  title: string,
  description: string,
  path: string = '',
  ogImage?: string,
  keywords?: string[]
): Metadata {
  const url = `${seoConfig.baseUrl}${path}`

  return {
    title: {
      default: title,
      template: '%s | ' + seoConfig.siteName,
    },
    description,
    keywords,

    authors: [
      { name: 'KIT Udhayam Team' },
      { name: seoConfig.collegeName },
    ],
    creator: 'KIT Udhayam',
    publisher: seoConfig.collegeName,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: seoConfig.locale,
      url,
      siteName: seoConfig.siteName,
      title,
      description,
      images: [
        {
          url: ogImage || seoConfig.ogImage,
          width: 1200,
          height: 630,
          alt: title,
          type: 'image/png',
        },
        {
          url: ogImage || seoConfig.ogImage,
          width: 400,
          height: 400,
          alt: title,
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage || seoConfig.ogImage],
      creator: seoConfig.twitterHandle,
      site: seoConfig.twitterHandle,
    },
    alternates: {
      canonical: url,
      languages: {
        'en-IN': url,
      },
    },
  }
}

export function generateEventMetadata(
  eventName: string,
  description: string,
  eventId: string | number,
  eventImage?: string,
  category?: string
): Metadata {
  const path = `/public/events/${eventId}`
  const keywords = [
    eventName,
    category || 'Event',
    'KIT Udhayam',
    'college fest',
    'Coimbatore',
    'KIT college',
  ]

  return generateBaseMetadata(
    `${eventName} | ${category || 'Event'} at KIT Udhayam 2025`,
    description.slice(0, 160),
    path,
    eventImage,
    keywords
  )
}

export function generateBreadcrumbs(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function generateEventSchema(
  eventName: string,
  description: string,
  startDate: string,
  endDate?: string,
  eventImage?: string,
  eventUrl?: string,
  price?: number
) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: eventName,
    description,
    startDate,
    endDate: endDate || startDate,
    location: {
      '@type': 'Place',
      name: seoConfig.collegeName,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Kalaignar Karunanidhi Institute of Technology',
        addressLocality: 'Coimbatore',
        addressRegion: 'Tamil Nadu',
        postalCode: '641109',
        addressCountry: 'IN',
      },
    },
    organizer: {
      '@type': 'Organization',
      name: seoConfig.siteName,
      url: seoConfig.baseUrl,
    },
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  }

  if (eventImage) schema.image = eventImage
  if (eventUrl) schema.url = eventUrl
  if (price !== undefined) {
    schema.offers = {
      '@type': 'Offer',
      price: price.toString(),
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: eventUrl,
    }
  }

  return schema
}

export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: seoConfig.siteName,
    alternateName: seoConfig.collegeName,
    url: seoConfig.baseUrl,
    logo: seoConfig.faviconUrl,
    description: seoConfig.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Coimbatore',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
      streetAddress: 'Kalaignar Karunanidhi Institute of Technology',
    },
    sameAs: [
      'https://twitter.com/kitudhayam',
      'https://instagram.com/kitudhayam',
    ],
  }
}

export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function generateWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: seoConfig.siteName,
    alternateName: seoConfig.collegeName,
    url: seoConfig.baseUrl,
    description: seoConfig.description,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${seoConfig.baseUrl}/public?page=events&search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function generateCollectionPageSchema(
  pageTitle: string,
  description: string,
  url: string,
  numberOfItems: number
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: pageTitle,
    description,
    url,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems,
    },
  }
}

export const seoKeywords = [
  'KIT Udhayam',
  'KIT Udhayam 2025',
  'Udhayam fest',
  'college fest',
  'KIT college fest',
  'Kalaignar Karunanidhi Institute of Technology',
  'KIT Coimbatore',
  'Coimbatore college fest',
  'intercollege fest',
  'technical fest',
  'cultural fest',
  'engineering college fest',
  'student fest',
  'fest registration',
  'college competitions',
  'technical events',
  'cultural events',
  'hackathon Coimbatore',
  'college competitions Coimbatore',
]
