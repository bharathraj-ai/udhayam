# Database Startup Scripts

This directory contains scripts for database connectivity verification and schema management.

## Scripts

### `check-db.ts`

Comprehensive database verification script that:

1. **Verifies Database Connectivity**
   - Tests connection to PostgreSQL database
   - Displays database name and connection status

2. **Checks Prisma Schema**
   - Verifies `prisma/schema.prisma` file exists
   - Validates schema file structure

3. **Generates Prisma Client**
   - Ensures Prisma Client is up-to-date
   - Generates TypeScript types from schema

4. **Verifies Database Schema**
   - Checks if required tables exist (users, events)
   - Validates critical columns are present
   - Reports any missing fields

5. **Applies Schema Changes**
   - Development: Uses `prisma db push` for quick updates
   - Production: Uses `prisma migrate deploy` for safe migrations
   - Automatically creates missing tables/columns

### `start-with-db-check.js`

Startup wrapper script that:
- Runs database checks before starting the application
- Works for both development (`npm run dev`) and production (`npm start`)
- Prevents application startup if database checks fail
- Provides clear console output with colored logging

## Usage

### Development

```bash
# Normal development (with DB checks)
npm run dev

# Skip DB checks (faster startup, not recommended)
npm run dev:skip-db
```

### Production

```bash
# Normal production start (with DB checks)
npm start

# Skip DB checks (not recommended)
npm start:skip-db
```

### Manual Database Checks

```bash
# Run database checks only
npm run db:check

# Push schema changes (development)
npm run db:push

# Generate Prisma Client
npm run db:generate

# Create and apply migrations (production)
npm run db:migrate

# Open Prisma Studio
npm run db:studio
```

## Console Output

The scripts provide colored console output:

- ✅ **Green**: Success messages
- ❌ **Red**: Error messages
- ⚠️ **Yellow**: Warning messages
- ℹ️ **Blue**: Information messages
- 🔍 **Cyan**: Section headers

## Environment Variables

Make sure these are set in `.env.local`:

```env
DATABASE_URL=postgresql://...
```

## Error Handling

If database checks fail:
- The application will **not start**
- Clear error messages are displayed
- Exit code 1 is returned
- Check the error messages for specific issues

## Production Considerations

In production:
- Uses migrations instead of `db push`
- More strict schema validation
- Requires migrations to be created in development first
- Run `npm run db:migrate` in development before deploying





