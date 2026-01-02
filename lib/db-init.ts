/**
 * Database Initialization Module
 * 
 * This module can be imported in your application to ensure
 * database is ready before handling requests
 */

import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
})

let isInitialized = false
let initializationPromise: Promise<void> | null = null

/**
 * Initialize database connection and verify schema
 * This should be called at application startup
 */
export async function initializeDatabase(): Promise<void> {
  if (isInitialized) {
    return
  }

  if (initializationPromise) {
    return initializationPromise
  }

  initializationPromise = (async () => {
    try {
      console.log("🔍 Verifying database connection...")
      
      // Test connection
      await prisma.$connect()
      await prisma.$queryRaw`SELECT 1`
      
      console.log("✅ Database connection verified")
      
      // Verify tables exist
      const usersTable = await prisma.$queryRaw<Array<{ table_name: string }>>`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = 'users'
      `
      
      const eventsTable = await prisma.$queryRaw<Array<{ table_name: string }>>`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = 'events'
      `
      
      if (usersTable.length === 0 || eventsTable.length === 0) {
        console.warn("⚠️  Database tables missing. Please run: npm run db:check")
        throw new Error("Database tables are missing. Run database setup first.")
      }
      
      console.log("✅ Database schema verified")
      isInitialized = true
    } catch (error) {
      console.error("❌ Database initialization failed:", error)
      throw error
    }
  })()

  return initializationPromise
}

/**
 * Get Prisma client instance
 * Make sure to call initializeDatabase() first
 */
export function getPrismaClient(): PrismaClient {
  if (!isInitialized) {
    console.warn("⚠️  Database not initialized. Call initializeDatabase() first.")
  }
  return prisma
}

/**
 * Gracefully disconnect from database
 */
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect()
  isInitialized = false
  initializationPromise = null
}

export default prisma





