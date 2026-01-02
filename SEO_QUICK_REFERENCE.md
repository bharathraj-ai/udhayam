# SEO Quick Reference - KIT Udhayam

## 🎯 Quick Stats

| Metric | Value |
|--------|-------|
| **Domain** | `kitudhayam.in` |
| **Base URL** | `https://kitudhayam.in` |
| **Sitemap** | `/sitemap.xml` |
| **Robots.txt** | `/robots.txt` |
| **Language** | English (en_IN) |
| **Target Region** | Coimbatore, Tamil Nadu, India |

---

## 📍 Key SEO Files

```
lib/seo.ts                           # SEO utilities & config
components/seo/json-ld.tsx           # Schema markup components
app/layout.tsx                       # Root metadata
app/robots.ts                        # Dynamic robots.txt
app/sitemap.ts                       # Dynamic sitemap
public/robots.txt                    # Static robots.txt fallback
next.config.mjs                      # Next.js configuration
.env / .env.example                  # Environment variables
```

---

## 🔧 Environment Variables

```env
# REQUIRED - Set to production domain
NEXT_PUBLIC_BASE_URL=https://kitudhayam.in

# Production app URL (for OAuth)
NEXT_PUBLIC_APP_URL=https://kitudhayamtest.onrender.com
```

---

## 📊 SEO Configuration

### Site Information
```typescript
const seoConfig = {
  baseUrl: 'https://kitudhayam.in',
  siteName: 'KIT Udhayam',
  description: 'KIT Udhayam 2025 - The biggest intercollege fest...',
  locale: 'en_IN',
  location: 'Coimbatore, Tamil Nadu, India',
  collegeName: 'Kalaignar Karunanidhi Institute of Technology',
  twitterHandle: '@kitudhayam',
  instagramHandle: 'kitudhayam',
}
```

### SEO Keywords (40+)
Primary: KIT Udhayam, college fest, Coimbatore  
Categories: Technical, Cultural, Competitions  
Long-tail: KIT Udhayam 2025, hackathon Coimbatore

---

## 🏷️ Meta Tag Standards

### Title Tag Format
```
{Page Name} | KIT Udhayam - Coimbatore's Premier College Fest
```
- Optimal length: 60-70 characters
- Include brand name
- Include primary keyword

### Meta Description Format
```
{Compelling description with CTA}. Learn more and register at kitudhayam.in!
```
- Length: 150-160 characters
- Include primary keyword
- Include CTA
- Unique per page

### Open Graph Image
- **Size:** 1200x630px (primary), 400x400px (secondary)
- **URL:** `https://res.cloudinary.com/dicccbpll/image/upload/v1765427904/udhayam/images/public/og-image.png`
- **Type:** PNG/JPG
- **Format:** Proper aspect ratio, readable text

---

## 📝 Page-Specific SEO

### Event Pages
**Metadata Generation:**
```typescript
import { generateEventMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return generateEventMetadata(
    eventName,
    description,
    eventId,
    eventImage,
    category
  )
}
```

**Schema Markup:**
```tsx
<EventJsonLd
  name={event.name}
  description={event.description}
  startDate={event.date}
  image={event.heroImage}
  url={eventUrl}
  price={event.price}
/>
```

### Static Pages
**Using generateBaseMetadata:**
```typescript
import { generateBaseMetadata } from '@/lib/seo'

export const metadata: Metadata = generateBaseMetadata(
  'Page Title',
  'Page description',
  '/path',
  ogImage,
  keywords
)
```

---

## 🔐 Security Headers (Auto-Applied)

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

---

## 🚀 Performance Optimization

### Caching Strategy
| Resource | TTL | Strategy |
|----------|-----|----------|
| Static assets | 1 year | Immutable, public |
| HTML pages | No cache | Revalidate on request |
| API routes | No cache | no-store |
| Images | 1 year | Browser cache |

### Image Optimization
- **Formats:** WebP, AVIF (auto-detection)
- **Lazy Loading:** Native browser lazy loading
- **Responsive:** Srcset for multiple sizes
- **CDN:** Cloudinary for global delivery

---

## 🌐 Robots.txt Rules

### Allowed
```
/                          # Home page
/public/*                  # Public pages
/public/events/*          # Event pages
/api/events               # Public API
/sitemap.xml              # Sitemap
```

### Blocked
```
/api/*                    # API (except public)
/portal/*                 # Admin portals
/qr/*                     # QR system
/join/*                   # Team join
/_next/*                  # Build artifacts
```

---

## 📋 Sitemap Information

### Static Pages in Sitemap
- Home: Priority 1.0, Daily
- Public: Priority 1.0, Daily
- Events: Priority 0.9, Daily
- About: Priority 0.7, Monthly
- Contact: Priority 0.6, Monthly
- Passes: Priority 0.8, Weekly

### Dynamic Pages
- Event pages: Priority 0.8, Weekly
- Updated with actual `lastModified` dates
- Only includes "Scheduled" status events
- Excludes deleted events

**Access:** `https://kitudhayam.in/sitemap.xml`

---

## 📊 Monitoring Commands

### Check Metadata
```bash
# View root metadata
npm run dev
# Visit https://localhost:3000 and check page source

# Validate metadata
npm run build  # Full type checking
```

### Test Open Graph
```
Visit: https://www.opengraphcheck.com/
Enter: https://kitudhayam.in/public/events/{eventId}
Check: Image, title, description rendering
```

### Validate Schema
```
Visit: https://schema.org/validate/
Paste: Page HTML source
Check: All schemas pass validation
```

---

## 🔍 Search Console Integration

### Tasks to Complete
1. **Create Google Search Console account**
   - Visit: `https://search.google.com/search-console`
   - Add property: `https://kitudhayam.in`

2. **Submit Sitemap**
   - Go to: Sitemaps section
   - Submit: `https://kitudhayam.in/sitemap.xml`

3. **Verify Domain**
   - Use: DNS TXT record verification
   - Or: HTML file upload
   - Or: Google Analytics

4. **Monitor**
   - Check: Coverage report monthly
   - Monitor: Core Web Vitals
   - Review: Search query performance

---

## 🐛 Common SEO Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| Sitemap not updating | Environment variable not set | Set `NEXT_PUBLIC_BASE_URL` |
| Metadata not showing | Invalid environment variable | Rebuild after .env change |
| Images not optimized | Unoptimized flag in config | Check `next.config.mjs` |
| 404 in robots.txt | File permissions | Verify `public/robots.txt` exists |
| Meta not on social | Incorrect image size | Use 1200x630px images |
| Crawl errors | Disallowed routes | Review `app/robots.ts` rules |

---

## 📱 Core Web Vitals Targets

| Metric | Good | Needs Improvement | Poor |
|--------|------|-------------------|------|
| LCP | < 2.5s | 2.5 - 4.0s | > 4.0s |
| INP | < 200ms | 200 - 500ms | > 500ms |
| CLS | < 0.1 | 0.1 - 0.25 | > 0.25 |
| TTFB | < 600ms | 600 - 1800ms | > 1800ms |

---

## 🎓 Learning Resources

### Official Docs
- [Next.js SEO](https://nextjs.org/learn/seo/)
- [Schema.org](https://schema.org/)
- [Google Search Central](https://developers.google.com/search)

### Testing Tools
- [PageSpeed Insights](https://pagespeed.web.dev/)
- [Mobile-Friendly Test](https://search.google.com/test/mobile-friendly)
- [Structured Data Test](https://schema.org/validate/)
- [OG Image Check](https://www.opengraphcheck.com/)

### Monitoring
- [Google Search Console](https://search.google.com/search-console)
- [Bing Webmaster](https://www.bing.com/webmasters)
- [Google Analytics](https://analytics.google.com/)

---

## 📞 Quick Contacts

| Role | Assignment |
|------|-----------|
| SEO Manager | [Assign] |
| Technical Lead | [Assign] |
| Content Manager | [Assign] |
| Analytics Lead | [Assign] |

---

## 🎯 Key Metrics to Track

- **Organic Traffic**: Impressions & Clicks from search
- **Rankings**: Position for target keywords
- **CTR**: Click-through rate from search results
- **Bounce Rate**: Session exit rate
- **Conversion Rate**: Registration rate from organic
- **Core Web Vitals**: LCP, INP, CLS scores
- **Crawl Stats**: Pages crawled, errors, coverage

---

**Last Updated:** December 20, 2025  
**Next Review:** January 20, 2026
