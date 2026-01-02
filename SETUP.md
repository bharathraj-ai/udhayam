# Google OAuth & Neon PostgreSQL with Prisma Setup Guide

This project uses native Google OAuth for authentication and Neon PostgreSQL with Prisma ORM for user data storage.

## Prerequisites

1. A Google Cloud project with OAuth 2.0 credentials
2. A Neon PostgreSQL database (free tier available)
3. A Cloudinary account for image/video storage (free tier available)
4. Node.js 18+ installed

## Setup Instructions

### 1. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API (or Google Identity Services API):
   - Go to "APIs & Services" > "Library"
   - Search for "Google Identity Services API" or "Google+ API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - If prompted, configure the OAuth consent screen first
   - Choose "Web application" as the application type
   - Add authorized JavaScript origins:
     - `http://localhost:3000` (for development)
     - Your production domain (for production)
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/google/callback` (for development)
     - `https://yourdomain.com/api/auth/google/callback` (for production)
   - Copy the Client ID and Client Secret (you'll need both for environment variables)

### 2. Neon PostgreSQL Setup

1. Go to [Neon Console](https://console.neon.tech/)
2. Sign up for a free account (if you don't have one)
3. Create a new project
4. Copy your connection string from the dashboard
   - It will look like: `postgresql://username:password@hostname/database?sslmode=require`
   - You can find it in the "Connection Details" section

### 3. Cloudinary Setup

1. Go to [Cloudinary](https://cloudinary.com/)
2. Sign up for a free account (if you don't have one)
3. Once logged in, go to your Dashboard
4. Copy the following credentials:
   - **Cloud Name**: Found in the Dashboard (e.g., `your-cloud-name`)
   - **API Key**: Found in the Dashboard under "Account Details"
   - **API Secret**: Found in the Dashboard under "Account Details" (click "Reveal" to see it)
5. These credentials will be used for uploading images and videos

### 4. Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Google OAuth Configuration
# Get these from Google Cloud Console > APIs & Services > Credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
# Optional: Custom redirect URI (defaults to http://localhost:3000/api/auth/google/callback for dev)
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

# Neon PostgreSQL Connection String
# Get this from your Neon dashboard
DATABASE_URL=postgresql://username:password@hostname/database?sslmode=require

# Cloudinary Configuration
# Get these from your Cloudinary dashboard: https://console.cloudinary.com/
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

**Important:** 
- Replace all placeholder values with your actual credentials
- Never commit `.env.local` to version control
- The `.env.local` file is already in `.gitignore`
- Use the same Client ID value for both `GOOGLE_CLIENT_ID` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- For OAuth redirect flow, you need both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- Make sure to add `http://localhost:3000/api/auth/google/callback` (or your production URL) to Authorized redirect URIs in Google Cloud Console

### 5. Install Dependencies

```bash
npm install
# or
npm install --legacy-peer-deps
```

### 6. Set Up Prisma

1. Generate Prisma Client:
   ```bash
   npx prisma generate
   ```

2. Push the database schema to your Neon database:
   ```bash
   npx prisma db push
   ```

   This will create all the necessary tables in your database based on the schema defined in `prisma/schema.prisma`.

3. (Optional) View your database in Prisma Studio:
   ```bash
   npx prisma studio
   ```

### 7. Run the Project

The application includes automatic database verification on startup:

```bash
# Development (with automatic DB checks)
npm run dev

# Production (with automatic DB checks)
npm start
```

**What happens on startup:**
1. ✅ Verifies database connectivity
2. ✅ Checks if Prisma schema file exists
3. ✅ Generates Prisma Client if needed
4. ✅ Verifies all required tables and columns exist
5. ✅ Automatically applies schema changes if needed
6. ✅ Starts the application only if all checks pass

**Skip DB checks (not recommended):**
```bash
npm run dev:skip-db  # Development without checks
npm start:skip-db    # Production without checks
```

## How It Works

1. **User Login**: Users sign in with Google using native Google OAuth 2.0
2. **Token Verification**: The Google ID token is verified on the server using Google Auth Library
3. **User Creation**: On first login, a user record is created in PostgreSQL using Prisma ORM with `googleId` as the unique identifier
4. **Onboarding**: If the user is not onboarded, they are redirected to the onboarding page
5. **Dashboard Access**: Only onboarded users can access the dashboard

## Flow

1. User visits the site → Sees landing page
2. User clicks "Get Started" → Redirected to `/login`
3. User signs in with Google → Google OAuth authenticates and returns ID token
4. ID token is sent to backend → Server verifies token with Google
5. If new user → User record created in PostgreSQL with `isOnboarded: false`
6. If not onboarded → Redirected to `/onboarding`
7. User completes onboarding → `isOnboarded` set to `true` in PostgreSQL
8. User redirected to `/dashboard`

## Database Schema

The database schema is defined in `prisma/schema.prisma`. The main models are:

### User Model
- `id` (Int, Primary Key, Auto-increment)
- `googleId` (String, Unique, Indexed)
- `email` (String, Unique, Indexed)
- `displayName`, `photoURL`, `isOnboarded`, `fullName`, `collegeCode`, `collegeName`, `department`, `year`, `mobile`
- `createdAt`, `updatedAt` (DateTime, Auto-managed)

### Event Model
- `id` (Int, Primary Key, Auto-increment)
- Event details: `name`, `category` (Enum), `date`, `time`, `location`, `description`, `image`, `fee`, `capacity`, `participants`
- Team settings: `participationType` (Enum), `minTeamMembers`, `maxTeamMembers`
- Status and customization: `status` (Enum), `rules` (JSON), `schedule` (JSON), `heroImage`, `pageLayout` (Enum), `primaryColor`, `secondaryColor`, `customSections` (JSON), `showStats`, `showRules`, `showSchedule`, `ctaText`, `ctaButtonColor`
- `createdAt`, `updatedAt` (DateTime, Auto-managed)

## Prisma Commands

- `npm run db:check` - Run database connectivity and schema verification
- `npm run db:generate` - Generate Prisma Client after schema changes
- `npm run db:push` - Push schema changes to database (development)
- `npm run db:migrate` - Create and apply migrations (recommended for production)
- `npm run db:studio` - Open Prisma Studio to view/edit data

## Database Startup Verification

The application automatically verifies database connectivity and schema before starting:

### Automatic Checks on Startup

When you run `npm run dev` or `npm start`, the following checks are performed:

1. **Database Connectivity**
   - Tests connection to PostgreSQL
   - Verifies database is accessible
   - Displays connection status

2. **Schema File Verification**
   - Checks if `prisma/schema.prisma` exists
   - Validates schema structure

3. **Prisma Client Generation**
   - Ensures Prisma Client is up-to-date
   - Generates TypeScript types

4. **Database Schema Verification**
   - Checks if required tables exist (users, events)
   - Validates critical columns are present
   - Reports missing fields

5. **Automatic Schema Updates**
   - Development: Uses `prisma db push` for quick updates
   - Production: Uses `prisma migrate deploy` for safe migrations
   - Creates missing tables/columns automatically

### Console Output

The startup script provides clear, colored console output:
- ✅ Green: Success messages
- ❌ Red: Error messages  
- ⚠️ Yellow: Warning messages
- ℹ️ Blue: Information messages

### Manual Database Checks

You can run database checks manually:

```bash
npm run db:check
```

This is useful for:
- Verifying database setup before deployment
- Troubleshooting connection issues
- Checking schema status

## API Routes

- `POST /api/auth/google` - Authenticate with Google ID token
- `POST /api/users` - Create a new user
- `GET /api/users/[googleId]` - Get user by Google ID
- `PATCH /api/users/[googleId]` - Update user data
- `POST /api/users/onboard` - Complete user onboarding
- `GET /api/events` - Get all events (with optional status/category filters)
- `POST /api/events` - Create a new event
- `GET /api/events/[id]` - Get event by ID
- `PUT /api/events/[id]` - Update event
- `DELETE /api/events/[id]` - Delete event
- `POST /api/upload` - Upload image or video to Cloudinary
- `DELETE /api/upload?publicId=...` - Delete file from Cloudinary

## Troubleshooting

### Google OAuth Errors
- Ensure Google Identity Services API is enabled in Google Cloud Console
- Check that your OAuth client ID and client secret are correct
- Verify authorized JavaScript origins include your domain
- **Important**: Make sure authorized redirect URIs include `/api/auth/google/callback` (e.g., `http://localhost:3000/api/auth/google/callback`)
- Make sure both `GOOGLE_CLIENT_ID` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` are set to the same value
- Ensure `GOOGLE_CLIENT_SECRET` is set (required for OAuth redirect flow)
- If using a custom redirect URI, set `GOOGLE_REDIRECT_URI` environment variable

### Render.com Deployment - Google OAuth Setup

When deploying to Render.com, you need to:

1. **Add Redirect URI to Google Cloud Console:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/) > APIs & Services > Credentials
   - Click on your OAuth 2.0 Client ID
   - Under "Authorized redirect URIs", add:
     - `https://kitudhayamtest.onrender.com/api/auth/google/callback`
     - (Replace `kitudhayamtest.onrender.com` with your actual Render.com domain)
   - Under "Authorized JavaScript origins", add:
     - `https://kitudhayamtest.onrender.com`
   - Click "Save"

2. **Set Environment Variables on Render.com:**
   - Go to your Render.com dashboard > Your Service > Environment
   - Add/verify these environment variables:
     - `GOOGLE_CLIENT_ID` - Your Google OAuth Client ID
     - `GOOGLE_CLIENT_SECRET` - Your Google OAuth Client Secret
     - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` - Same as `GOOGLE_CLIENT_ID`
     - `GOOGLE_REDIRECT_URI` - `https://kitudhayamtest.onrender.com/api/auth/google/callback` (optional, but recommended)
     - OR set `NEXT_PUBLIC_APP_URL` - `https://kitudhayamtest.onrender.com` (alternative to GOOGLE_REDIRECT_URI)
   
   **Note:** Render.com automatically sets `RENDER_EXTERNAL_URL`, but explicitly setting `GOOGLE_REDIRECT_URI` is recommended for reliability.

3. **Verify the Redirect URI:**
   - The redirect URI in your code will be automatically detected from:
     1. `GOOGLE_REDIRECT_URI` (if set)
     2. `RENDER_EXTERNAL_URL` (automatically set by Render.com)
     3. `NEXT_PUBLIC_APP_URL` (if set)
   - Check your Render.com logs to see which redirect URI is being used (look for "🔗 Using..." messages)

4. **Common Issues:**
   - **"redirect_uri_mismatch" error**: The redirect URI in Google Cloud Console doesn't match what your app is using. Check Render.com logs to see the actual redirect URI being used.
   - **Authentication works on localhost but not production**: This usually means the production redirect URI isn't added to Google Cloud Console.
   - **"Invalid client" error**: Check that `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set correctly in Render.com environment variables.

### Database Errors
- Check your Neon PostgreSQL connection string
- Verify the connection string includes `?sslmode=require`
- Ensure your Neon project is active
- Run `npx prisma db push` to ensure tables are created
- Verify network access to Neon (check firewall settings if applicable)

### Prisma Errors
- Run `npm run db:check` to verify database setup and see detailed error messages
- Run `npm run db:generate` after schema changes
- Ensure `DATABASE_URL` is set correctly in `.env.local`
- Check that Prisma Client is generated: `npm run db:generate`
- The startup script automatically applies schema changes, but you can manually run:
  - Development: `npm run db:push`
  - Production: `npm run db:migrate`
- If startup fails, check the colored console output for specific error messages

### Build Errors
- Run `npm install` or `npm install --legacy-peer-deps` to resolve peer dependency issues
- Clear `.next` folder and rebuild if needed
- Ensure all environment variables are set correctly
- Run `npx prisma generate` before building

### Authentication Issues
- Clear browser cache and localStorage
- Check browser console for errors
- Verify the Google OAuth script is loading correctly
- Ensure the callback URL matches your authorized redirect URIs

### Database Connection Issues
- Verify your `DATABASE_URL` environment variable is set correctly
- Check that your Neon project is not paused (free tier projects auto-pause after inactivity)
- Ensure you're using the correct connection string format
- Try reconnecting from the Neon dashboard to get a fresh connection string
- Run `npx prisma db push` to ensure schema is synced

### Cloudinary Issues
- Verify all three Cloudinary environment variables are set: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Check that your Cloudinary account is active
- Ensure you haven't exceeded your free tier limits (25GB storage, 25GB bandwidth/month)
- Verify the API key and secret are correct (they're case-sensitive)
- Check Cloudinary dashboard for any account restrictions

## Using Cloudinary for Images and Videos

### Uploading Images

```typescript
import { uploadImage } from "@/lib/cloudinary"

// Upload from base64 string
const result = await uploadImage(base64String, {
  folder: "udhyam/events",
  width: 1200,
  height: 800,
  crop: "fill",
  quality: "auto",
})

// Use result.secure_url for the image URL
```

### Uploading Videos

```typescript
import { uploadVideo } from "@/lib/cloudinary"

const result = await uploadVideo(base64String, {
  folder: "udhyam/videos",
  resource_type: "video",
})

// Use result.secure_url for the video URL
```

### Using the Upload API

```typescript
// Upload via API endpoint
const formData = new FormData()
formData.append("file", file)
formData.append("folder", "udhyam/events")
formData.append("resourceType", "image")

const response = await fetch("/api/upload", {
  method: "POST",
  body: formData,
})

const { data } = await response.json()
// Use data.url for the uploaded file URL
```

### Deleting Files

```typescript
import { deleteFile } from "@/lib/cloudinary"

await deleteFile("public-id", "image")
```

Or via API:

```typescript
await fetch(`/api/upload?publicId=${publicId}&resourceType=image`, {
  method: "DELETE",
})
```
