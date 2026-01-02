/**
 * QR System Type Definitions
 */

export interface BaseQRPayload {
  type: 'entry' | 'band';
  sig: string;
}

export interface EntryQRPayload extends BaseQRPayload {
  type: 'entry';
  userId: number;
  email: string;
  createdAt: string;
}

export interface BandQRPayload extends BaseQRPayload {
  type: 'band';
  qrId: string;
  templateId: string;
}

export type QRPayload = EntryQRPayload | BandQRPayload;

export interface EntryQRResponse {
  exists: boolean;
  qrPayload?: string;
  qrImage?: string;
}

export interface GenerateEntryQRResponse {
  qrPayload: string;
  qrImage: string;
}

export interface VerifyEntryQRRequest {
  qrPayload: string;
}

export interface VerifyEntryQRResponse {
  status: 'ok' | 'invalid';
  user?: {
    id: number;
    email: string;
    fullName: string | null;
    collegeName: string | null;
    department: string | null;
    year: string | null;
  };
  bandAssigned?: boolean;
  bandId?: string | null;
  bandAssignedAt?: Date | null;
  registrationsCount?: number;
  message?: string;
  error?: string;
}

export interface GenerateBandQRRequest {
  count: number;
}

export interface GenerateBandQRResponse {
  templateId: string;
  bands: Array<{
    qrId: string;
    qrImage: string;
    status: string;
  }>;
}

export interface AssignBandQRRequest {
  qrId: string;
  userId: number;
}

export interface AssignBandQRResponse {
  success: boolean;
  assignedAt: Date;
  message?: string;
}

export interface VerifyBandQRRequest {
  qrId: string;
}

export interface VerifyBandQRResponse {
  valid: boolean;
  band?: {
    qrId: string;
    status: string;
    templateId: string;
  };
  assigned: boolean;
  user?: {
    id: number;
    email: string;
    fullName: string | null;
    collegeName: string | null;
    department: string | null;
  } | null;
  message?: string;
}



