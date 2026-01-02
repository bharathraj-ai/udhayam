/**
 * POST /api/qr/band/generate
 * Generate bulk band QR codes (admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { createSignedPayload, encodeToQR, generateShortId } from '@/utils/qr/qrSigner';
import { QR_TYPES } from '@/utils/qr/constants';
import type {
  GenerateBandQRRequest,
  GenerateBandQRResponse,
  BandQRPayload
} from '@/utils/qr/qrTypes';

export async function POST(request: NextRequest) {
  try {
    // TODO: Add admin authentication check here
    // For now, allowing all authenticated users

    const body: GenerateBandQRRequest = await request.json();
    const { count } = body;

    if (!count || count < 1 || count > 1000) {
      return NextResponse.json(
        { error: 'Count must be between 1 and 1000' },
        { status: 400 }
      );
    }

    // Create BandTemplate
    const template = await prisma.bandTemplate.create({
      data: {
        count,
      },
    });

    const bands = [];

    // Generate bands
    for (let i = 0; i < count; i++) {
      // Generate unique qrId
      let qrId = generateShortId(8);

      // Ensure uniqueness
      let existingBand = await prisma.bandQR.findUnique({
        where: { qrId },
      });

      while (existingBand) {
        qrId = generateShortId(8);
        existingBand = await prisma.bandQR.findUnique({
          where: { qrId },
        });
      }

      // Build payload WITHOUT userId
      const payloadData = {
        type: QR_TYPES.BAND,
        qrId,
        templateId: template.id,
      };

      // Sign payload
      const signedPayload = createSignedPayload(payloadData) as BandQRPayload;
      const qrCode = JSON.stringify(signedPayload);

      // Generate QR image
      const qrImage = await encodeToQR(signedPayload);

      // Save BandQR record
      const bandQR = await prisma.bandQR.create({
        data: {
          qrId,
          qrCode,
          qrImage,
          userId: undefined,
          extra: {},
          templateId: template.id,
          status: 'unassigned',
        },
      });

      bands.push({
        qrId: bandQR.qrId,
        qrImage: bandQR.qrImage,
        status: bandQR.status,
      });
    }

    const response: GenerateBandQRResponse = {
      templateId: template.id,
      bands,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error generating band QR codes:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}



