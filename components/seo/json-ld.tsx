import { generateOrganizationSchema, generateEventSchema, generateBreadcrumbs, generateWebsiteSchema, seoConfig } from '@/lib/seo'

interface OrganizationJsonLdProps {
  name?: string
  url?: string
  logo?: string
  description?: string
}

export function OrganizationJsonLd({
  name = seoConfig.siteName,
  url = seoConfig.baseUrl,
  logo = seoConfig.faviconUrl,
  description = seoConfig.description,
}: OrganizationJsonLdProps) {
  const jsonLd = generateOrganizationSchema()

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      suppressHydrationWarning
    />
  )
}

interface EventJsonLdProps {
  name: string
  description: string
  startDate: string
  endDate?: string
  location?: string
  image?: string
  url: string
  organizer?: string
  price?: number
  currency?: string
}

export function EventJsonLd({
  name,
  description,
  startDate,
  endDate,
  location,
  image,
  url,
  organizer,
  price,
  currency = 'INR',
}: EventJsonLdProps) {
  const jsonLd = generateEventSchema(
    name,
    description,
    startDate,
    endDate,
    image,
    url,
    price
  )

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      suppressHydrationWarning
    />
  )
}

interface BreadcrumbJsonLdProps {
  items: Array<{
    name: string
    url: string
  }>
}

export function BreadcrumbJsonLd({ items }: BreadcrumbJsonLdProps) {
  const jsonLd = generateBreadcrumbs(items)

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      suppressHydrationWarning
    />
  )
}

export function WebsiteJsonLd() {
  const jsonLd = generateWebsiteSchema()

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      suppressHydrationWarning
    />
  )
}
