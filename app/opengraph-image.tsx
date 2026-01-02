import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export const alt = 'KIT Udhayam 2025 - Coimbatore\'s Premier Intercollege Fest'
export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
          }}
        />
        
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            zIndex: 1,
          }}
        >
          <h1
            style={{
              fontSize: 120,
              fontWeight: 900,
              background: 'linear-gradient(to right, #60a5fa, #3b82f6)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              margin: 0,
              marginBottom: 20,
            }}
          >
            UDHAYAM
          </h1>
          
          <div
            style={{
              fontSize: 48,
              color: 'white',
              marginBottom: 40,
              fontWeight: 600,
            }}
          >
            KIT Udhayam 2025
          </div>
          
          <div
            style={{
              fontSize: 32,
              color: 'rgba(255, 255, 255, 0.8)',
              maxWidth: 900,
              lineHeight: 1.4,
              textAlign: 'center',
            }}
          >
            Coimbatore's Premier Intercollege Fest
          </div>
          
          <div
            style={{
              fontSize: 28,
              color: 'rgba(255, 255, 255, 0.6)',
              marginTop: 40,
            }}
          >
            Kalaignar Karunanidhi Institute of Technology
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
