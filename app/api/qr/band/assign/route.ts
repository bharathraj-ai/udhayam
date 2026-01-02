/**
 * POST /api/qr/band/assign
 * Assign a band QR to a user at the gate
 */

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import type { AssignBandQRRequest, AssignBandQRResponse } from '@/utils/qr/qrTypes';

export async function POST(request: NextRequest) {
  try {
    // TODO: Add gate staff authentication check here

    const body: AssignBandQRRequest = await request.json();
    const { qrId, userId } = body;

    if (!qrId || !userId) {
      return NextResponse.json(
        { error: 'qrId and userId are required' },
        { status: 400 }
      );
    }

    // Fetch band QR
    const bandQR = await prisma.bandQR.findUnique({
      where: { qrId },
    });

    if (!bandQR) {
      return NextResponse.json(
        { error: 'Band QR not found' },
        { status: 404 }
      );
    }

    // Check if already assigned
    if (bandQR.status === 'assigned' && bandQR.userId) {
      return NextResponse.json(
        { 
          success: false,
          message: `Band already assigned to user ${bandQR.userId}` 
        },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Ensure user doesn't already have an assigned band
    const existingUserBand = await prisma.bandQR.findFirst({
      where: {
        userId,
        status: 'assigned',
      },
      select: { qrId: true },
    });

    if (existingUserBand) {
      return NextResponse.json(
        {
          success: false,
          message: `User already has an assigned band (${existingUserBand.qrId}). Unassign it before assigning a new one.`,
        },
        { status: 400 }
      );
    }

    // Update band QR
    const updatedBand = await prisma.bandQR.update({
      where: { qrId },
      data: {
        userId,
        status: 'assigned',
      },
    });

    const response: AssignBandQRResponse = {
      success: true,
      assignedAt: updatedBand.createdAt,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error assigning band QR:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}



