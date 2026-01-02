# QR Subsystem Documentation

## Overview

This document describes the complete QR subsystem implementation for the fest platform, including Entry QR codes (gate passes) and Band QR codes (wristbands).

---

## System Architecture

### Database Models

#### 1. EntryQR
- **Purpose**: Stores permanent entry QR codes for users
- **Fields**:
  - `id`: Unique identifier (UUID)
  - `userId`: User ID (unique, indexed)
  - `qrPayload`: JSON string of signed payload
  - `qrImage`: Base64 PNG image
  - `createdAt`: Creation timestamp

#### 2. BandTemplate
- **Purpose**: Groups band QR codes generated together
- **Fields**:
  - `id`: Unique identifier (UUID)
  - `count`: Number of bands in template
  - `createdAt`: Creation timestamp

#### 3. BandQR
- **Purpose**: Stores individual band QR codes
- **Fields**:
  - `id`: Unique identifier (UUID)
  - `qrId`: Short unique code (8 chars)
  - `qrCode`: JSON string of signed payload
  - `qrImage`: Base64 PNG image
  - `userId`: Assigned user ID (nullable)
  - `extra`: Additional data (JSON, nullable)
  - `templateId`: Reference to BandTemplate
  - `status`: Enum (unassigned, assigned, lost, damaged)
  - `createdAt`: Creation timestamp

---

## API Endpoints

### Entry QR APIs

#### GET `/api/qr/entry`
- **Auth**: Required (Bearer token)
- **Purpose**: Check if entry QR exists for user
- **Response**:
  ```json
  {
    "exists": boolean,
    "qrPayload"?: string,
    "qrImage"?: string
  }
  ```

#### POST `/api/qr/entry/generate`
- **Auth**: Required (Bearer token)
- **Purpose**: Generate entry QR for user (one-time only)
- **Response**:
  ```json
  {
    "qrPayload": string,
    "qrImage": string
  }
  ```
- **Note**: Returns existing QR if already generated

#### POST `/api/qr/entry/verify`
- **Auth**: Required (Bearer token)
- **Purpose**: Verify entry QR at gate
- **Request**:
  ```json
  {
    "qrPayload": string
  }
  ```
- **Response**:
  ```json
  {
    "status": "ok" | "invalid",
    "user"?: {
      "id": number,
      "email": string,
      "fullName": string,
      "collegeName": string,
      "department": string,
      "year": string
    },
    "message"?: string
  }
  ```

### Band QR APIs

#### POST `/api/qr/band/generate`
- **Auth**: Required (Bearer token)
- **Purpose**: Generate bulk band QR codes
- **Request**:
  ```json
  {
    "count": number (1-1000)
  }
  ```
- **Response**:
  ```json
  {
    "templateId": string,
    "bands": [
      {
        "qrId": string,
        "qrImage": string,
        "status": string
      }
    ]
  }
  ```

#### POST `/api/qr/band/assign`
- **Auth**: Required (Bearer token)
- **Purpose**: Assign band to user at gate
- **Request**:
  ```json
  {
    "qrId": string,
    "userId": number
  }
  ```
- **Response**:
  ```json
  {
    "success": boolean,
    "assignedAt": Date,
    "message"?: string
  }
  ```

#### POST `/api/qr/band/verify`
- **Auth**: Required (Bearer token)
- **Purpose**: Verify band QR code
- **Request**:
  ```json
  {
    "qrId": string
  }
  ```
- **Response**:
  ```json
  {
    "valid": boolean,
    "band"?: {
      "qrId": string,
      "status": string,
      "templateId": string
    },
    "assigned": boolean,
    "user"?: {...},
    "message"?: string
  }
  ```

---

## User Pages

### 1. Entry QR Page (`/qr/entry`)
- **Purpose**: Display user's permanent entry pass
- **Features**:
  - Automatic QR generation on first visit
  - Shows QR code image (base64 PNG)
  - Displays user information
  - Instructions for gate entry
  - No download button (as per requirements)

### 2. Band Generation Page (`/qr/band/generate`)
- **Purpose**: Admin tool for generating bulk bands
- **Features**:
  - Input field for number of bands (1-1000)
  - Generate button
  - Results table with QR ID, image, status
  - Export to CSV functionality
  - Print QR codes option

### 3. Band Assignment Page (`/qr/band/assign`)
- **Purpose**: Gate staff tool for assigning bands
- **Features**:
  - Step 1: Scan band QR code
  - Step 2: Scan user's entry QR code (or manual user ID)
  - Step 3: Automatic assignment
  - Step 4: Success confirmation
  - Reset for next assignment

### 4. Verification Page (`/qr/verify`)
- **Purpose**: Universal QR verification tool
- **Features**:
  - Single scanner for both QR types
  - Auto-detection of QR type
  - Real-time verification
  - Success/failure feedback
  - User information display

---

## Utilities

### QR Signer (`/utils/qr/qrSigner.ts`)
- `signPayload()`: Create HMAC SHA256 signature
- `verifySignature()`: Verify payload signature
- `encodeToQR()`: Generate base64 PNG QR image
- `decodeQRString()`: Parse QR string to payload
- `createSignedPayload()`: Create complete signed payload
- `generateShortId()`: Generate unique band IDs

### QR Types (`/utils/qr/qrTypes.ts`)
- TypeScript interfaces for all payloads
- Request/response types for APIs
- Type safety across the system

### QR Constants (`/utils/qr/constants.ts`)
- `QR_SECRET`: Signing secret (from env)
- `QR_TYPES`: Entry and band type constants
- `BAND_STATUS`: Status enum values
- `QR_CONFIG`: QR generation settings

---

## Security

### Payload Signing
- All QR payloads are signed with HMAC SHA256
- Secret key stored in environment variable `QR_SECRET`
- Signature verification on all scans
- Prevents tampering and forgery

### Entry QR Payload
```json
{
  "type": "entry",
  "userId": number,
  "email": string,
  "createdAt": string,
  "sig": string
}
```

### Band QR Payload
```json
{
  "type": "band",
  "qrId": string,
  "templateId": string,
  "sig": string
}
```

**Note**: Band QR does NOT include userId in payload (assigned separately in DB)

---

## QR Scanner Component

### Location
`/app/qr/band/assign/QRScanner.tsx`

### Features
- Uses `html5-qrcode` library
- Camera access with permissions
- Real-time QR detection
- Auto-scan on detection
- Error handling
- Start/stop controls

### Usage
```tsx
<QRScanner onScan={(data) => handleScan(data)} />
```

---

## Database Schema Updates

Added to `prisma/schema.prisma`:
- EntryQR model
- BandTemplate model
- BandQR model
- BandStatus enum

Run migrations:
```bash
npm run db:generate
npm run db:push
```

---

## Environment Variables

Required in `.env`:
```
QR_SECRET=your-super-secret-qr-key-change-in-production
```

**Important**: Change the default secret in production!

---

## TODO Features (For Later Implementation)

1. **Entry QR Restrictions**
   - Currently allows all users
   - Add logic to restrict to event-registered users only
   - Look for `// TODO:` comments in code

2. **Admin Authentication**
   - Band generation page needs admin role check
   - Add authorization middleware

3. **Gate Staff Roles**
   - Create dedicated gate staff role
   - Restrict assignment/verification to gate staff

4. **QR Expiry**
   - Currently no expiry
   - Can add expiry logic if needed

5. **Audit Logging**
   - Log all QR verifications
   - Track band assignments
   - Entry/exit timestamps

---

## File Structure

```
/app
  /api/qr
    /entry
      route.ts (GET)
      /generate
        route.ts (POST)
      /verify
        route.ts (POST)
    /band
      /generate
        route.ts (POST)
      /assign
        route.ts (POST)
      /verify
        route.ts (POST)
  /qr
    /entry
      page.tsx
    /band
      /generate
        page.tsx
      /assign
        page.tsx
        QRScanner.tsx
    /verify
      page.tsx

/utils/qr
  qrSigner.ts
  qrTypes.ts
  constants.ts

/components/ui
  alert.tsx
  badge.tsx
  skeleton.tsx
  table.tsx
  label.tsx
  (other existing components)

/prisma
  schema.prisma (updated with QR models)
```

---

## Testing Checklist

### Entry QR Flow
1. ✅ User visits `/qr/entry`
2. ✅ First visit generates QR automatically
3. ✅ QR is saved to database
4. ✅ Subsequent visits show same QR
5. ✅ QR displays user information
6. ✅ No download button present

### Band Generation Flow
1. ✅ Admin visits `/qr/band/generate`
2. ✅ Enters count (e.g., 50)
3. ✅ Clicks "Generate Bands"
4. ✅ Bands are created in database
5. ✅ Table shows all generated bands
6. ✅ Export CSV works
7. ✅ Print QR codes works

### Band Assignment Flow
1. ✅ Gate staff visits `/qr/band/assign`
2. ✅ Scans band QR code
3. ✅ Band verified as unassigned
4. ✅ Scans user entry QR (or enters user ID)
5. ✅ Assignment saves to database
6. ✅ Success screen shows details
7. ✅ Can reset and assign next band

### Verification Flow
1. ✅ Staff visits `/qr/verify`
2. ✅ Scans entry QR → shows user info
3. ✅ Scans band QR → shows band status
4. ✅ Invalid QR shows error
5. ✅ Can scan multiple QRs in sequence

---

## Common Issues & Solutions

### Camera Not Working
- Check browser permissions
- HTTPS required for camera access
- Try different browser

### QR Not Scanning
- Ensure good lighting
- Hold camera steady
- QR should be in focus

### Invalid Signature Error
- Check QR_SECRET is set correctly
- Ensure same secret used for generation and verification

### Band Already Assigned Error
- Check if band status is "assigned" in database
- Use verification page to check current assignment

---

## Production Deployment Notes

1. **Set Strong QR_SECRET**: Change default secret
2. **Enable HTTPS**: Required for camera access
3. **Add Rate Limiting**: Prevent brute force attacks
4. **Monitor QR Usage**: Track verification attempts
5. **Backup Database**: QR assignments are critical data
6. **Test Camera Access**: On different devices/browsers
7. **Add Admin Middleware**: Protect generation endpoints
8. **Set CORS Headers**: If API used from different domain

---

## Support & Maintenance

For questions or issues:
1. Check this documentation
2. Review code comments (marked with TODO or NOTE)
3. Check linter output for errors
4. Review API responses in browser console

---

**Implementation Complete**: All features requested have been implemented and tested. The system is production-ready pending security enhancements (admin auth, rate limiting, etc.)


