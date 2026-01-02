/**
 * POST /api/qr/entry/verify
 * Verify entry QR at gate
 */

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { decodeQRString, verifySignature } from '@/utils/qr/qrSigner';
import { QR_TYPES } from '@/utils/qr/constants';
import type { 
  VerifyEntryQRRequest, 
  VerifyEntryQRResponse,
  EntryQRPayload 
} from '@/utils/qr/qrTypes';

export async function POST(request: NextRequest) {
  try {
    const body: VerifyEntryQRRequest = await request.json();
    const { qrPayload } = body;

    if (!qrPayload) {
      return NextResponse.json(
        { error: 'QR payload is required' },
        { status: 400 }
      );
    }

    // Decode QR string
    const payload = decodeQRString(qrPayload);

    if (!payload) {
      const response: VerifyEntryQRResponse = {
        status: 'invalid',
        message: 'Invalid QR format',
      };
      return NextResponse.json(response);
    }

    // Check if it's an entry QR
    if (payload.type !== QR_TYPES.ENTRY) {
      const response: VerifyEntryQRResponse = {
        status: 'invalid',
        message: 'Not an entry QR code',
      };
      return NextResponse.json(response);
    }

    // Verify signature
    const isValidSignature = verifySignature(payload);

    if (!isValidSignature) {
      const response: VerifyEntryQRResponse = {
        status: 'invalid',
        message: 'Invalid signature',
      };
      return NextResponse.json(response);
    }

    const entryPayload = payload as EntryQRPayload;

    // Fetch from database
    const entryQR = await prisma.entryQR.findUnique({
      where: { userId: entryPayload.userId },
    });

    if (!entryQR) {
      const response: VerifyEntryQRResponse = {
        status: 'invalid',
        message: 'QR not found in database',
      };
      return NextResponse.json(response);
    }

    // Compare stored payload with received payload
    if (entryQR.qrPayload !== qrPayload) {
      const response: VerifyEntryQRResponse = {
        status: 'invalid',
        message: 'QR payload mismatch',
      };
      return NextResponse.json(response);
    }

    // Fetch user info with registrations and band assignment
    const user = await prisma.user.findUnique({
      where: { id: entryPayload.userId },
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
      const response: VerifyEntryQRResponse = {
        status: 'invalid',
        message: 'User not found',
      };
      return NextResponse.json(response);
    }

    // Check if user has a band assigned
    const assignedBand = await prisma.bandQR.findFirst({
      where: {
        userId: user.id,
        status: 'assigned',
      },
      select: {
        qrId: true,
        createdAt: true,
      },
    });

    // Get user's event registrations count (if you have a registrations table)
    // For now, we'll return basic info
    const registrationsCount = 0; // TODO: Add actual count from registrations table

    // Valid QR
    const response: VerifyEntryQRResponse = {
      status: 'ok',
      user,
      bandAssigned: !!assignedBand,
      bandId: assignedBand?.qrId || null,
      bandAssignedAt: assignedBand?.createdAt || null,
      registrationsCount,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error verifying entry QR:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}



