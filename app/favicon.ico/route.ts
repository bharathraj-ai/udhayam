import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Fetch the favicon from Cloudinary - UDHAYAM favicon
    const response = await fetch(
      'https://res.cloudinary.com/dicccbpll/image/upload/v1765427904/udhayam/images/public/favicon.png'
    )
    
    if (!response.ok) {
      throw new Error('Failed to fetch favicon')
    }
    
    const imageBuffer = await response.arrayBuffer()
    
    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    })
  } catch (error) {
    console.error('Error fetching favicon:', error)
    // Fallback: redirect to Cloudinary UDHAYAM favicon
    return NextResponse.redirect(
      'https://res.cloudinary.com/dicccbpll/image/upload/v1765427904/udhayam/images/public/favicon.png',
      307
    )
  }
}

