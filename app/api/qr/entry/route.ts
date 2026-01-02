/**
 * GET /api/qr/entry
 * Fetch existing entry QR for logged-in user
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  verifyAccessToken,
  verifyRefreshToken,
  generateAccessToken,
  extractTokenFromHeader,
} from '@/lib/jwt';
import prisma from '@/lib/prisma';
import type { EntryQRResponse } from '@/utils/qr/qrTypes';

async function getUserFromRequest(request: NextRequest): Promise<{ userId: number; newAccessToken?: string } | null> {
  // Method 1: Try userId from query param (for Google OAuth users)
  const url = new URL(request.url);
  const userIdParam = url.searchParams.get('userId');
  if (userIdParam) {
    const userId = parseInt(userIdParam);
    if (!isNaN(userId)) {
      return { userId };
    }
  }

  // Method 1b: Try googleId from query param for OAuth-only users
  const googleIdParam = url.searchParams.get('googleId');
  if (googleIdParam) {
    const user = await prisma.user.findUnique({
      where: { googleId: googleIdParam },
      select: { id: true },
    });
    if (user?.id) {
      return { userId: user.id };
    }
  }

  // Method 2: Try access token
  const accessToken =
    extractTokenFromHeader(request.headers.get('Authorization')) ||
    request.cookies.get('accessToken')?.value;

  if (accessToken) {
    try {
      const decoded = verifyAccessToken(accessToken);
      return { userId: decoded.userId };
    } catch {
      // fall through to refresh token
    }
  }

  // Method 3: Try refresh token
  const refreshToken = request.cookies.get('refreshToken')?.value;
  if (!refreshToken) return null;

  try {
    const refreshPayload = verifyRefreshToken(refreshToken);
    const newAccessToken = generateAccessToken({
      userId: refreshPayload.userId,
      email: refreshPayload.email,
      role: refreshPayload.role,
    });
    return { userId: refreshPayload.userId, newAccessToken };
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const auth = await getUserFromRequest(request);
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = auth.userId;

    // Check if EntryQR exists for this user
    const entryQR = await prisma.entryQR.findUnique({
      where: { userId },
    });

    if (!entryQR) {
      const response: EntryQRResponse = {
        exists: false,
      };
      return NextResponse.json(response);
    }

    const response: EntryQRResponse = {
      exists: true,
      qrPayload: entryQR.qrPayload,
      qrImage: entryQR.qrImage,
    };

    const res = NextResponse.json(response);
    if (auth.newAccessToken) {
      res.cookies.set('accessToken', auth.newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 15,
        path: '/',
      });
    }
    return res;
  } catch (error) {
    console.error('Error fetching entry QR:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

