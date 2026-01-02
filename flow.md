## UDHAYAM Website Flow (End-to-End)

This document describes **how the website works**, from **routes → UI screens → API calls → database**, including role-based portals and QR/attendance flows.

---

## High-level architecture

### Single Next.js app (UI + API)

- **Frontend (UI)**: Next.js App Router pages under `app/**/page.tsx`
- **Backend (API)**: Next.js route handlers under `app/api/**/route.ts`
- **Database**: PostgreSQL via Prisma (`prisma/schema.prisma`)
- **Media**: Cloudinary via `/api/upload`
- **Auth state (client)**:
  - Google OAuth users: stored `user` object in `localStorage`
  - JWT users: `accessToken` stored in `localStorage` (and also set as `httpOnly` cookie during JWT login/register)

### Root navigation

- `/` → redirects to `/public`

---

## Routes & portals (sitemap)

### Public portal (no login required)

- `/public` (single-page portal, internally switches sections via `?page=home|events|about|contact`)
- `/public/events` → redirects to `/public?page=events`
- `/public/events/[id]` → event detail page
- `/public/auth/login` → public login
- `/public/auth/register` → public signup
- `/public/auth/callback` → Google OAuth callback handler page (reads base64 payloads from URL)
- `/public/register/[eventId]` → registration form UI (currently **local-only**, see notes)
- `/public/registration-success/[eventId]` → registration success UI (currently **local-only**, see notes)

### Role-based portals (login required)

- `/portal/user` (student user portal)
  - `?page=dashboard|profile|onboarding|gatepass`
- `/portal/admin` (admin + department_admin)
  - `?page=overview|dashboard|event-management|events|coordinator-assignment|qr-verify|profile`
- `/portal/superadmin`
  - `?page=overview|user-management|department-management|sub-department-management|event-management|qr-verify`
- `/portal/coordinator`
  - `?page=scan|registrations|reports|attendance`
- `/portal/auth/login` (alternate login page intended for portal users)

### QR / gate / band utility pages

- `/qr/entry` → student entry gate-pass QR generator/view
- `/qr/verify` → gate verification + band assignment (same flow as portal “QR Verify”)
- `/qr/band/generate` → bulk band QR generation UI (admin tool)
- `/qr/band/assign` → band assignment workflow UI (band → entry → assign)
- `/qr/verify-qr` → **legacy verifier UI** (calls a non-existent API endpoint; see notes)

---

## Roles & access rules

Roles (Prisma `UserRole`):

- `superadmin`
- `admin`
- `department_admin`
- `coordinator`
- `student_user`

### Portal routing rules

- If `isOnboarded === false` → redirect to `/portal/user?page=onboarding` (even for non-student roles in some flows).
- `getPortalUrl(role, isOnboarded)` routes:
  - superadmin → `/portal/superadmin`
  - admin → `/portal/admin`
  - department_admin → `/portal/admin?page=dashboard`
  - coordinator → `/portal/coordinator`
  - student_user → `/portal/user`

### Public portal restriction

When logged in:
- **student_user** may remain on `/public`
- **all other roles** are redirected into their role portal

---

## Authentication flows

The app supports **two auth paths**:

### A) Google OAuth (redirect flow)

1. User clicks “Continue with Google”
2. Browser navigates to:
   - `GET /api/auth/google?redirect=/portal/user` (redirect destination stored in OAuth state)
3. Google redirects back to:
   - `GET /api/auth/google/callback?code=...&state=...`
4. Server:
   - exchanges code → Google user info
   - upserts `User` (by `googleId`)
   - redirects to `/public/auth/callback?user=...&userData=...`
5. `/public/auth/callback`:
   - stores `localStorage.user`
   - sets AuthContext state
   - redirects to the correct portal via role + onboarding

### B) Email/password JWT

1. Login:
   - `POST /api/auth/login` → returns `{ accessToken, refreshToken, user, userData }`
   - sets cookies: `refreshToken` (httpOnly), `accessToken` (httpOnly)
   - UI stores `accessToken` in `localStorage`
2. Register:
   - `POST /api/auth/register` → returns same shape as login
3. Verify:
   - `GET /api/auth/verify` with `Authorization: Bearer <accessToken>`
4. Refresh:
   - `POST /api/auth/refresh` (uses cookie `refreshToken`, returns new access token)
5. Logout:
   - `POST /api/auth/logout` clears refresh cookie

---

## Main website user journeys (UI → API)

### 1) Public browsing (anyone)

- **Browse events**:
  - UI: `/public?page=events`
  - API: `GET /api/events`

- **View event details**:
  - UI: `/public/events/[id]`
  - API: `GET /api/events/[id]`

- **Favorite events (logged-in users)**:
  - UI: `EventsBrowser`, `User Dashboard`
  - API:
    - `GET /api/favorites` (JWT users) or `GET /api/favorites?googleId=...` (Google-only users)
    - `POST /api/favorites` body `{ eventId }`
    - `DELETE /api/favorites?eventId=...` (optionally also `googleId=...`)

### 2) Student onboarding (required before using portal fully)

1. User logs in
2. If `isOnboarded=false` → redirect to `/portal/user?page=onboarding`
3. User submits onboarding data:
   - API: `POST /api/users/onboard`
4. UI refreshes user state and redirects to `/portal/user`

### 3) Student portal (after onboarding)

- `/portal/user?page=dashboard`
  - shows user info + favorites
  - favorites loaded via `/api/favorites` (as above)

- `/portal/user?page=profile`
  - updates user profile
  - API:
    - Google users: `PATCH /api/users/[googleId]`
    - Some admin screens also update via `PATCH /api/users/update/[id]`

- `/portal/user?page=gatepass`
  - embeds `/qr/entry`

### 4) Entry gate-pass QR (student)

UI: `/qr/entry`

1. UI checks if entry QR exists:
   - `GET /api/qr/entry`
   - If Google-only (no JWT), UI may call:
     - `GET /api/qr/entry?userId=...` or `?googleId=...`
2. If missing, UI generates:
   - `POST /api/qr/entry/generate` (also supports `?userId=` or `?googleId=`)
3. QR is stored in DB table `entry_qrs` and displayed as an image.

### 5) Gate verification + band assignment (gate staff / portal)

UI options:
- `/qr/verify` (standalone)
- `/portal/*?page=qr-verify` (embedded component)

Flow:
1. Scan **Entry QR** (payload JSON with `type: "entry"`)
2. Verify with backend:
   - `POST /api/qr/entry/verify` body `{ qrPayload }`
   - Backend verifies:
     - payload format + signature
     - QR matches DB record for that user
     - returns user info + band assignment status
3. If band not assigned → scan **Band QR**
4. Assign band to user:
   - `POST /api/qr/band/assign` body `{ qrId, userId }`
   - Backend ensures:
     - band exists and is unassigned
     - user exists
     - user does not already have an assigned band

### 6) Band QR generation (admin tool)

UI: `/qr/band/generate`

- `POST /api/qr/band/generate` body `{ count }`
- Creates:
  - `band_templates` record
  - `band_qrs` records with signed payload and QR images

### 7) Band QR verification (optional helper)

UI: `/qr/band/assign` (step “verify band”)

- `POST /api/qr/band/verify` body `{ qrId }`
- Checks:
  - band exists
  - signature valid
  - assignment status and (if assigned) user info

### 8) Attendance scanning (coordinator / volunteer)

UI: `/portal/coordinator?page=attendance` (AttendanceScanner)

Flow:
1. Load volunteer permissions:
   - `GET /api/volunteer/me` (requires `Authorization: Bearer <token>`)
2. Scan band QR → check eligibility:
   - `POST /api/attendance/check-band` body `{ bandId }`
   - backend finds:
     - band assignment → user
     - whether user has an active registration for an allowed event
     - whether attendance already marked
3. If eligible, mark attendance:
   - `POST /api/attendance/mark` body `{ bandId, eventId }`
   - writes to `attendance` table (links to `registration` when present)

### 9) Admin & superadmin management

#### Event management

- List events:
  - `GET /api/events` (admins can include deleted via query flags)
- Create event:
  - `POST /api/events` (requires admin/superadmin)
- Update event:
  - `PUT /api/events` (bulk-ish update endpoint; requires admin/superadmin)
  - `PUT /api/events/[id]` exists too (note: currently does not enforce auth in that route)
- Delete/soft-delete:
  - `DELETE /api/events?id=<id>` (soft delete unless superadmin + permanent=true)
  - `POST /api/events/bulk` for bulk delete/restore/status updates

#### Departments / sub-departments (superadmin only)

- Departments:
  - `GET /api/departments`
  - `POST /api/departments`
  - `GET|PATCH|DELETE /api/departments/[id]`
- Sub-departments:
  - `GET /api/sub-departments`
  - `POST /api/sub-departments`
  - `GET|PATCH|DELETE /api/sub-departments/[id]`

#### User lists / user updates

Used by admin/superadmin UI:
- `GET /api/users/all` (paged/filterable user list)
- `GET /api/users/departments` (distinct department strings from users)
- `PATCH /api/users/update/[id]` (edit user by numeric id, includes role changes)
- `DELETE /api/users/update/[id]`

---

## Data model (what gets stored)

Core tables (from Prisma):

- `users`: identity + role + onboarding fields
- `events`: event catalog + customization + soft delete fields
- `favorites`: user-event favorites
- `registrations`: user-event registrations (active/cancelled/completed)
- `entry_qrs`: one entry QR per user
- `band_templates`, `band_qrs`: band QR inventory + assignments
- `attendance`: attendance marks per event, linked to registration and band
- `volunteer_assignments`: links volunteers to events

---

## Known gaps / inconsistencies (important for understanding current behavior)

### Registration UI is not wired to DB yet

- `/public/register/[eventId]` and `/public/registration-success/[eventId]` currently store “registration” in **localStorage**, not via `/api/registrations`.
- Backend currently exposes:
  - `GET /api/registrations` (list registrations)
  - There is **no** `POST /api/registrations` implemented yet in the current code.

### Legacy QR verify page points to a missing endpoint

- `/qr/verify-qr` calls `POST /api/qr/entry-verify` but the implemented endpoint is:
  - `POST /api/qr/entry/verify`

---

## Quick API index (by area)

### Auth

- `GET /api/auth/google`
- `GET /api/auth/google/callback`
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/verify`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/debug` (env/redirect diagnostics)

### Events

- `GET|POST|PUT|DELETE /api/events`
- `GET|PUT|DELETE /api/events/[id]`
- `POST /api/events/bulk`
- `PATCH /api/events/coordinator` (department_admin coordinator details update)

### Users

- `GET|POST /api/users`
- `GET|PATCH /api/users/[uid]` (googleId)
- `POST /api/users/onboard`
- `GET /api/users/all`
- `GET /api/users/departments`
- `PATCH|DELETE /api/users/update/[id]`

### Favorites

- `GET|POST|DELETE /api/favorites`

### QR / Attendance / Volunteer

- `GET /api/qr/entry`
- `POST /api/qr/entry/generate`
- `POST /api/qr/entry/verify`
- `POST /api/qr/band/generate`
- `POST /api/qr/band/verify`
- `POST /api/qr/band/assign`
- `POST /api/attendance/check-band`
- `POST /api/attendance/mark`
- `GET /api/volunteer/me`

### Media

- `POST /api/upload` (multipart form upload to Cloudinary)
- `DELETE /api/upload?publicId=...`


