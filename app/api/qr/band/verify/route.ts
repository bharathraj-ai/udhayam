/**
 * POST /api/qr/band/verify
 * Verify a band QR code
 */

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { decodeQRString, verifySignature } from '@/utils/qr/qrSigner';
import { QR_TYPES } from '@/utils/qr/constants';
import type { 
  VerifyBandQRRequest, 
  VerifyBandQRResponse,
  BandQRPayload 
} from '@/utils/qr/qrTypes';

export async function POST(request: NextRequest) {
  try {
    const body: VerifyBandQRRequest = await request.json();
    const { qrId } = body;

    if (!qrId) {
      return NextResponse.json(
        { error: 'qrId is required' },
        { status: 400 }
      );
    }

    // Fetch band from database
    const bandQR = await prisma.bandQR.findUnique({
      where: { qrId },
    });

    if (!bandQR) {
      const response: VerifyBandQRResponse = {
        valid: false,
        assigned: false,
        message: 'Band QR not found',
      };
      return NextResponse.json(response);
    }

    // Decode and verify signature
    const payload = decodeQRString(bandQR.qrCode);

    if (!payload) {
      const response: VerifyBandQRResponse = {
        valid: false,
        assigned: false,
        message: 'Invalid QR format',
      };
      return NextResponse.json(response);
    }

    // Check if it's a band QR
    if (payload.type !== QR_TYPES.BAND) {
      const response: VerifyBandQRResponse = {
        valid: false,
        assigned: false,
        message: 'Not a band QR code',
      };
      return NextResponse.json(response);
    }

    // Verify signature
    const isValidSignature = verifySignature(payload);

    if (!isValidSignature) {
      const response: VerifyBandQRResponse = {
        valid: false,
        assigned: false,
        message: 'Invalid signature',
      };
      return NextResponse.json(response);
    }

    const bandPayload = payload as BandQRPayload;

    // Check if qrId matches
    if (bandPayload.qrId !== qrId) {
      const response: VerifyBandQRResponse = {
        valid: false,
        assigned: false,
        message: 'QR ID mismatch',
      };
      return NextResponse.json(response);
    }

    // Fetch user if assigned
    let user = null;
    if (bandQR.userId) {
      const userRecord = await prisma.user.findUnique({
        where: { id: bandQR.userId },
        select: {
          id: true,
          email: true,
          fullName: true,
          collegeName: true,
          department: true,
        },
      });
      user = userRecord;
    }

    const response: VerifyBandQRResponse = {
      valid: true,
      band: {
        qrId: bandQR.qrId,
        status: bandQR.status,
        templateId: bandQR.templateId,
      },
      assigned: bandQR.status === 'assigned' && bandQR.userId !== null,
      user,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error verifying band QR:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}




