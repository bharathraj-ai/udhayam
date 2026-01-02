/**
 * QR System Constants
 */

export const QR_SECRET = process.env.QR_SECRET || 'your-super-secret-qr-key-change-in-production';

export const QR_TYPES = {
  ENTRY: 'entry',
  BAND: 'band',
} as const;

export const BAND_STATUS = {
  UNASSIGNED: 'unassigned',
  ASSIGNED: 'assigned',
  LOST: 'lost',
  DAMAGED: 'damaged',
} as const;

export const QR_CONFIG = {
  errorCorrectionLevel: 'M' as const,
  type: 'image/png' as const,
  quality: 0.92,
  margin: 1,
  width: 300,
  color: {
    dark: '#000000',
    light: '#FFFFFF',
  },
};



