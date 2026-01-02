import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://kitudhayam.in'
  const currentDate = new Date()

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
      alternates: {
        languages: {
          'en-IN': baseUrl,
        },
      },
    },
    {
      url: `${baseUrl}/public`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
      alternates: {
        languages: {
          'en-IN': `${baseUrl}/public`,
        },
      },
    },
    {
      url: `${baseUrl}/public?page=events`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 0.9,
      alternates: {
        languages: {
          'en-IN': `${baseUrl}/public?page=events`,
        },
      },
    },
    {
      url: `${baseUrl}/public?page=about`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: {
        languages: {
          'en-IN': `${baseUrl}/public?page=about`,
        },
      },
    },
    {
      url: `${baseUrl}/public?page=contact`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.6,
      alternates: {
        languages: {
          'en-IN': `${baseUrl}/public?page=contact`,
        },
      },
    },
    {
      url: `${baseUrl}/public/passes`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates: {
        languages: {
          'en-IN': `${baseUrl}/public/passes`,
        },
      },
    },
  ]

  let eventPages: MetadataRoute.Sitemap = []

  try {
    const events = await prisma.event.findMany({
      where: {
        isDeleted: false,
        status: 'Scheduled',
      },
      select: {
        id: true,
        updatedAt: true,
        category: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    })

    eventPages = events.map((event) => {
      let priority = 0.8
      if (event.category === 'Technical') {
        priority = 0.85
      } else if (event.category === 'Cultural' || event.category === 'Workshop') {
        priority = 0.82
      }

      return {
        url: `${baseUrl}/public/events/${event.id}`,
        lastModified: event.updatedAt,
        changeFrequency: 'weekly' as const,
        priority,
        alternates: {
          languages: {
            'en-IN': `${baseUrl}/public/events/${event.id}`,
          },
        },
      }
    })
  } catch (error) {
    console.error('Error fetching events for sitemap:', error)
  }

  return [...staticPages, ...eventPages]
}
