/**
 * POST /api/qr/entry/generate
 * Generate entry QR for logged-in user (one-time generation)
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  verifyAccessToken,
  verifyRefreshToken,
  generateAccessToken,
  extractTokenFromHeader,
} from '@/lib/jwt';
import prisma from '@/lib/prisma';
import { createSignedPayload, encodeToQR } from '@/utils/qr/qrSigner';
import { QR_TYPES } from '@/utils/qr/constants';
import type { EntryQRPayload, GenerateEntryQRResponse } from '@/utils/qr/qrTypes';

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
      // fall through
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

export async function POST(request: NextRequest) {
  try {
    const auth = await getUserFromRequest(request);
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = auth.userId;

    // Check if QR already exists
    const existingQR = await prisma.entryQR.findUnique({
      where: { userId },
    });

    if (existingQR) {
      // Return existing QR instead of regenerating
      const response: GenerateEntryQRResponse = {
        qrPayload: existingQR.qrPayload,
        qrImage: existingQR.qrImage,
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
    }

    // Fetch user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        collegeName: true,
        department: true,
        year: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // TODO: Later add logic to check if user has event registrations
    // For now, allow all users

    // Build payload
    const createdAt = new Date().toISOString();
    const payloadData = {
      type: QR_TYPES.ENTRY,
      userId: user.id,
      email: user.email,
      createdAt,
    };

    // Sign payload
    const signedPayload = createSignedPayload(payloadData) as EntryQRPayload;
    const qrPayloadString = JSON.stringify(signedPayload);

    // Generate QR image
    const qrImage = await encodeToQR(signedPayload);

    // Save to database
    await prisma.entryQR.create({
      data: {
        userId: user.id,
        qrPayload: qrPayloadString,
        qrImage,
      },
    });

    const response: GenerateEntryQRResponse = {
      qrPayload: qrPayloadString,
      qrImage,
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
  } catch (error: any) {
    console.error('Error generating entry QR:', error);
    console.error('Error details:', {
      message: error?.message,
      stack: error?.stack,
      name: error?.name,
    });
    return NextResponse.json(
      { error: 'Internal server error', details: error?.message || 'Unknown error' },
      { status: 500 }
    );
  }
}

