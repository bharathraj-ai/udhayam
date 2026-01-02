/**
 * QR Code Signing and Generation Utilities
 */

import crypto from 'crypto';
import QRCode from 'qrcode';
import { QR_SECRET, QR_CONFIG } from './constants';
import type { QRPayload } from './qrTypes';

/**
 * Sign a payload with HMAC SHA256
 */
export function signPayload(payload: Omit<QRPayload, 'sig'>): string {
  const dataToSign = JSON.stringify(payload);
  const signature = crypto
    .createHmac('sha256', QR_SECRET)
    .update(dataToSign)
    .digest('hex');
  return signature;
}

/**
 * Verify the signature of a payload
 */
export function verifySignature(payload: QRPayload): boolean {
  try {
    const { sig, ...dataWithoutSig } = payload;
    const expectedSignature = signPayload(dataWithoutSig);
    return crypto.timingSafeEqual(
      Buffer.from(sig),
      Buffer.from(expectedSignature)
    );
  } catch (error) {
    console.error('Signature verification error:', error);
    return false;
  }
}

/**
 * Encode payload to QR code base64 PNG
 */
export async function encodeToQR(payload: QRPayload): Promise<string> {
  try {
    const payloadString = JSON.stringify(payload);
    const qrImageBase64 = await QRCode.toDataURL(payloadString, QR_CONFIG);
    return qrImageBase64;
  } catch (error) {
    console.error('QR encoding error:', error);
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Decode a QR string to payload
 */
export function decodeQRString(qrString: string): QRPayload | null {
  try {
    const payload = JSON.parse(qrString) as QRPayload;
    return payload;
  } catch (error) {
    console.error('QR decoding error:', error);
    return null;
  }
}

/**
 * Create a signed payload
 */
export function createSignedPayload<T extends Omit<QRPayload, 'sig'>>(
  payload: T
): QRPayload {
  const sig = signPayload(payload);
  return { ...payload, sig } as unknown as QRPayload;
}

/**
 * Generate a unique short ID for band QR codes
 */
export function generateShortId(length: number = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed similar looking chars
  let result = '';
  const randomBytes = crypto.randomBytes(length);

  for (let i = 0; i < length; i++) {
    result += chars[randomBytes[i] % chars.length];
  }

  return result;
}



