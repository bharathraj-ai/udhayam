#!/usr/bin/env tsx
/**
 * Database Connectivity and Schema Verification Script
 * 
 * This script runs before the application starts to:
 * 1. Verify database connectivity
 * 2. Check if all necessary tables/fields exist
 * 3. Apply schema updates if needed
 * 4. Ensure database is ready before application starts
 */

import { PrismaClient } from "@prisma/client"
import { execSync } from "child_process"
import * as fs from "fs"
import * as path from "path"

// Helper function to wait
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const prisma = new PrismaClient({
  log: ["error", "warn"],
})

interface CheckResult {
  success: boolean
  message: string
  details?: any
}

// Colors for console output
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
}

function log(message: string, color: string = colors.reset) {
  console.log(`${color}${message}${colors.reset}`)
}

function logSection(title: string) {
  log("\n" + "=".repeat(60), colors.cyan)
  log(`  ${title}`, colors.bright + colors.cyan)
  log("=".repeat(60), colors.cyan)
}

function logSuccess(message: string) {
  log(`✓ ${message}`, colors.green)
}

function logError(message: string) {
  log(`✗ ${message}`, colors.red)
}

function logWarning(message: string) {
  log(`⚠ ${message}`, colors.yellow)
}

function logInfo(message: string) {
  log(`ℹ ${message}`, colors.blue)
}

/**
 * Step 1: Verify Database Connectivity
 */
async function verifyDatabaseConnection(): Promise<CheckResult> {
  logSection("Step 1: Verifying Database Connectivity")
  
  try {
    logInfo("Attempting to connect to database...")
    
    // Try to connect and run a simple query
    await prisma.$connect()
    await prisma.$queryRaw`SELECT 1`
    
    logSuccess("Database connection established successfully")
    
    // Get database info
    const dbInfo = await prisma.$queryRaw<Array<{ current_database: string }>>`
      SELECT current_database()
    `
    
    if (dbInfo.length > 0) {
      logInfo(`Connected to database: ${dbInfo[0].current_database}`)
    }
    
    return {
      success: true,
      message: "Database connection verified",
      details: { database: dbInfo[0]?.current_database },
    }
  } catch (error: any) {
    logError(`Failed to connect to database: ${error.message}`)
    return {
      success: false,
      message: `Database connection failed: ${error.message}`,
      details: error,
    }
  }
}

/**
 * Step 2: Check if Prisma schema file exists
 */
function checkPrismaSchema(): CheckResult {
  logSection("Step 2: Checking Prisma Schema")
  
  const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma")
  
  if (!fs.existsSync(schemaPath)) {
    logError("Prisma schema file not found!")
    return {
      success: false,
      message: "Prisma schema file (prisma/schema.prisma) not found",
    }
  }
  
  logSuccess("Prisma schema file found")
  logInfo(`Schema path: ${schemaPath}`)
  
  return {
    success: true,
    message: "Prisma schema file exists",
  }
}

/**
 * Step 3: Generate Prisma Client if needed
 */
async function generatePrismaClient(): Promise<CheckResult> {
  logSection("Step 3: Generating Prisma Client")
  
  try {
    // Check if Prisma Client is already generated
    const prismaClientPath = path.join(process.cwd(), "node_modules", ".prisma", "client", "index.js")
    const prismaClientExists = fs.existsSync(prismaClientPath)
    
    if (prismaClientExists) {
      logInfo("Prisma Client already exists, verifying...")
      
      // Try to import Prisma Client to verify it works
      try {
        // Clear require cache to ensure fresh import
        try {
          const clientPath = require.resolve("@prisma/client")
          delete require.cache[clientPath]
        } catch (e) {
          // Path not in cache, that's okay
        }
        require("@prisma/client")
        logSuccess("Prisma Client is already generated and valid")
        return {
          success: true,
          message: "Prisma Client already exists",
        }
      } catch (importError: any) {
        logWarning("Prisma Client exists but may be outdated or corrupted")
        logInfo("Attempting to regenerate...")
      }
    }
    
    logInfo("Generating Prisma Client...")
    
    // On Windows, sometimes files are locked. Try with retry logic
    let lastError: any = null
    const maxRetries = 3
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 1) {
          logInfo(`Retry attempt ${attempt}/${maxRetries} (waiting ${attempt}s for file locks to release)...`)
          // Wait before retrying (Windows file locks)
          await wait(attempt * 1000)
        }
        
        execSync("npx prisma generate", {
          stdio: "pipe", // Use pipe to capture output
          cwd: process.cwd(),
          env: { ...process.env },
        })
        
        logSuccess("Prisma Client generated successfully")
        return {
          success: true,
          message: "Prisma Client generated",
        }
      } catch (error: any) {
        lastError = error
        const errorMessage = error.message || error.toString() || ""
        const stderr = error.stderr?.toString() || ""
        const fullError = errorMessage + stderr
        
        // Check if it's a Windows permission error (EPERM)
        if (fullError.includes("EPERM") || fullError.includes("operation not permitted")) {
          if (attempt < maxRetries) {
            logWarning(`Windows file permission error detected (attempt ${attempt}/${maxRetries})`)
            logInfo("This usually means a file is locked. Waiting before retry...")
            continue
          } else {
            // If Prisma Client already exists, this might be okay
            if (prismaClientExists) {
              logWarning("Prisma Client generation failed due to file lock, but existing client found.")
              logInfo("Attempting to use existing Prisma Client...")
              try {
                // Clear cache and try again
                try {
                  const clientPath = require.resolve("@prisma/client")
                  delete require.cache[clientPath]
                } catch (e) {
                  // Path not in cache
                }
                require("@prisma/client")
                logSuccess("Using existing Prisma Client (regeneration skipped due to file lock)")
                logWarning("If you encounter issues, try closing all IDEs/terminals and run: npm run db:generate")
                return {
                  success: true,
                  message: "Using existing Prisma Client",
                }
              } catch (importError: any) {
                logError("Existing Prisma Client is not usable")
              }
            }
          }
        }
        
        // If not a retry-able error or last attempt, break
        if (attempt === maxRetries) {
          break
        }
      }
    }
    
    logError(`Failed to generate Prisma Client after ${maxRetries} attempts`)
    logError(`Error: ${lastError?.message || lastError?.toString() || "Unknown error"}`)
    logInfo("\nTroubleshooting tips:")
    logInfo("1. Close all IDEs, terminals, and Node processes")
    logInfo("2. Run: npm run db:generate manually")
    logInfo("3. Check if antivirus is blocking file operations")
    logInfo("4. Try running as administrator if needed")
    logInfo("5. Delete node_modules/.prisma folder and try again")
    
    return {
      success: false,
      message: `Prisma Client generation failed: ${lastError?.message || lastError?.toString() || "Unknown error"}`,
      details: lastError,
    }
  } catch (error: any) {
    logError(`Failed to generate Prisma Client: ${error.message}`)
    return {
      success: false,
      message: `Prisma Client generation failed: ${error.message}`,
      details: error,
    }
  }
}

/**
 * Step 4: Check if tables exist and verify schema
 */
async function checkDatabaseSchema(): Promise<CheckResult> {
  logSection("Step 4: Checking Database Schema")
  
  try {
    // Check if users table exists
    const usersTable = await prisma.$queryRaw<Array<{ table_name: string }>>`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'users'
    `
    
    // Check if events table exists
    const eventsTable = await prisma.$queryRaw<Array<{ table_name: string }>>`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'events'
    `
    
    const tablesExist = usersTable.length > 0 && eventsTable.length > 0
    
    if (tablesExist) {
      logSuccess("Required tables exist (users, events)")
      
      // Verify key columns exist
      const usersColumns = await prisma.$queryRaw<Array<{ column_name: string }>>`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'users'
      `
      
      const eventsColumns = await prisma.$queryRaw<Array<{ column_name: string }>>`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'events'
      `
      
      logInfo(`Users table has ${usersColumns.length} columns`)
      logInfo(`Events table has ${eventsColumns.length} columns`)
      
      // Check for critical columns (using flexible matching)
      // Note: Column names might be in snake_case (database) or camelCase (Prisma)
      // We check for snake_case versions since that's what's in the database
      // Only check for truly required columns - optional columns like google_id are not required
      const requiredUserColumns = [
        { snake: "email", camel: "email", required: true },
        { snake: "id", camel: "id", required: true },
        { snake: "is_onboarded", camel: "isOnboarded", required: true },
      ]
      const optionalUserColumns = [
        { snake: "google_id", camel: "googleId", required: false },
      ]
      const criticalEventColumns = ["name", "category", "status"]
      
      const userColumnNames = usersColumns.map((c) => c.column_name.toLowerCase())
      const eventColumnNames = eventsColumns.map((c) => c.column_name.toLowerCase())
      
      // Check if at least one variant (snake_case or camelCase) exists for each required column
      const missingRequiredUserColumns = requiredUserColumns
        .filter((col) => {
          const snakeExists = userColumnNames.includes(col.snake.toLowerCase())
          const camelExists = userColumnNames.includes(col.camel.toLowerCase())
          return !snakeExists && !camelExists
        })
        .map((col) => `${col.snake}/${col.camel}`)
      
      // Check optional columns (just for info, don't fail if missing)
      const missingOptionalUserColumns = optionalUserColumns
        .filter((col) => {
          const snakeExists = userColumnNames.includes(col.snake.toLowerCase())
          const camelExists = userColumnNames.includes(col.camel.toLowerCase())
          return !snakeExists && !camelExists
        })
        .map((col) => `${col.snake}/${col.camel}`)
      
      const missingEventColumns = criticalEventColumns.filter(
        (col) => !eventColumnNames.includes(col.toLowerCase())
      )
      
      // Only fail if required columns are missing
      const missingUserColumns = missingRequiredUserColumns
      
      // In production, be more lenient - just warn, don't fail
      const isProduction = process.env.NODE_ENV === "production"
      
      // Log optional columns as info, not warnings
      if (missingOptionalUserColumns.length > 0) {
        logInfo(`Optional columns not found in users: ${missingOptionalUserColumns.join(", ")} (these are optional)`)
      }
      
      if (missingUserColumns.length > 0 || missingEventColumns.length > 0) {
        logWarning("Some required columns may be missing or have different names")
        if (missingUserColumns.length > 0) {
          logWarning(`Required in users (not found): ${missingUserColumns.join(", ")}`)
          logInfo(`Available users columns: ${usersColumns.map((c) => c.column_name).join(", ")}`)
        }
        if (missingEventColumns.length > 0) {
          logWarning(`Required in events (not found): ${missingEventColumns.join(", ")}`)
          logInfo(`Available events columns: ${eventsColumns.map((c) => c.column_name).join(", ")}`)
        }
        
        if (isProduction) {
          // In production, don't fail - just warn
          logWarning("⚠ Production mode: Schema mismatch detected but allowing startup")
          logWarning("⚠ Please ensure your database schema matches the Prisma schema")
          return {
            success: true, // Allow startup in production
            message: "Schema verification completed with warnings",
            details: { missingUserColumns, missingEventColumns },
          }
        } else {
          // In development, fail if critical columns are missing
          return {
            success: false,
            message: "Critical columns missing",
            details: { missingUserColumns, missingEventColumns },
          }
        }
      }
      
      logSuccess("All critical columns exist")
      return {
        success: true,
        message: "Database schema verified",
        details: {
          usersColumns: usersColumns.length,
          eventsColumns: eventsColumns.length,
        },
      }
    } else {
      logWarning("Required tables do not exist")
      return {
        success: false,
        message: "Required tables missing",
        details: {
          usersExists: usersTable.length > 0,
          eventsExists: eventsTable.length > 0,
        },
      }
    }
  } catch (error: any) {
    logError(`Failed to check database schema: ${error.message}`)
    return {
      success: false,
      message: `Schema check failed: ${error.message}`,
      details: error,
    }
  }
}

/**
 * Step 5: Apply schema changes
 */
function applySchemaChanges(isProduction: boolean = false): CheckResult {
  logSection("Step 5: Applying Schema Changes")
  
  try {
    // This function should only be called in development
    if (isProduction) {
      logError("Schema changes should not be auto-applied in production!")
      return {
        success: false,
        message: "Auto-applying schema changes in production is disabled for safety",
      }
    }
    
    // Development mode only
    logInfo("Development mode: Pushing schema changes...")
    execSync("npx prisma db push --skip-generate", {
      stdio: "inherit",
      cwd: process.cwd(),
    })
    logSuccess("Schema changes applied successfully")
    
    // Try to generate Prisma Client separately (handles Windows file locks better)
    logInfo("Generating Prisma Client after schema push...")
    try {
      execSync("npx prisma generate", {
        stdio: "pipe",
        cwd: process.cwd(),
      })
      logSuccess("Prisma Client generated after schema push")
    } catch (genError: any) {
      // If generation fails due to file lock, check if existing client works
      const genErrorMsg = genError.message || genError.toString() || ""
      if (genErrorMsg.includes("EPERM") || genErrorMsg.includes("operation not permitted")) {
        logWarning("Prisma Client generation failed due to file lock")
        logInfo("Checking if existing Prisma Client is usable...")
        try {
          require("@prisma/client")
          logSuccess("Existing Prisma Client is usable (generation skipped)")
        } catch (importError) {
          logWarning("Existing Prisma Client not usable, but schema is updated")
          logInfo("You may need to run 'npm run db:generate' manually")
        }
      } else {
        throw genError
      }
    }
    
    return {
      success: true,
      message: "Schema changes applied",
    }
  } catch (error: any) {
    logError(`Failed to apply schema changes: ${error.message}`)
    return {
      success: false,
      message: `Schema update failed: ${error.message}`,
      details: error,
    }
  }
}

/**
 * Main function to run all checks
 */
async function main() {
  const isProduction = process.env.NODE_ENV === "production"
  
  log("\n", colors.reset)
  log("╔══════════════════════════════════════════════════════════╗", colors.cyan)
  log("║     Database Connectivity & Schema Verification        ║", colors.cyan)
  log("╚══════════════════════════════════════════════════════════╝", colors.cyan)
  log(`Mode: ${isProduction ? "PRODUCTION" : "DEVELOPMENT"}`, colors.bright)
  log(`Time: ${new Date().toISOString()}`, colors.blue)
  
  const results: CheckResult[] = []
  
  // Step 1: Verify database connection
  const connectionResult = await verifyDatabaseConnection()
  results.push(connectionResult)
  
  if (!connectionResult.success) {
    logError("\n❌ Database connection failed. Application cannot start.")
    await prisma.$disconnect()
    process.exit(1)
  }
  
  // Step 2: Check Prisma schema
  const schemaCheckResult = checkPrismaSchema()
  results.push(schemaCheckResult)
  
  if (!schemaCheckResult.success) {
    logError("\n❌ Prisma schema file not found. Application cannot start.")
    await prisma.$disconnect()
    process.exit(1)
  }
  
  // Step 3: Generate Prisma Client
  const generateResult = await generatePrismaClient()
  results.push(generateResult)
  
  if (!generateResult.success) {
    logError("\n❌ Failed to generate Prisma Client. Application cannot start.")
    await prisma.$disconnect()
    process.exit(1)
  }
  
  // Step 4: Check database schema
  let schemaVerifyResult = await checkDatabaseSchema()
  
  // Step 5: Apply schema changes if needed (only in development)
  if (!schemaVerifyResult.success) {
    if (isProduction) {
      // In production, don't auto-apply changes - just warn
      logWarning("\n⚠ Schema verification failed in PRODUCTION mode.")
      logWarning("⚠ Automatic schema changes are disabled in production for safety.")
      logInfo("\n📋 To update the schema in production:")
      logInfo("   1. Create a migration locally: npx prisma migrate dev --name migration_name")
      logInfo("   2. Apply the migration in production: npx prisma migrate deploy")
      logInfo("   3. Or use: npx prisma db push (with caution - may cause data loss)")
      logWarning("\n⚠ Application will start, but schema mismatches may cause runtime errors.")
      logWarning("⚠ Please ensure your database schema matches the Prisma schema.")
      // In production, we'll allow the app to start but warn about potential issues
      // Don't exit - let the app start and handle errors at runtime
    } else {
      // In development, try to apply changes
      logWarning("\n⚠ Schema verification failed. Attempting to apply changes...")
      const applyResult = applySchemaChanges(isProduction)
      results.push(applyResult)
      
      if (!applyResult.success) {
        logError("\n❌ Failed to apply schema changes. Application cannot start.")
        await prisma.$disconnect()
        process.exit(1)
      }
      
      // Re-verify after applying changes
      logInfo("\nRe-verifying schema after changes...")
      schemaVerifyResult = await checkDatabaseSchema()
      
      if (!schemaVerifyResult.success) {
        logError("\n❌ Schema verification still failing after update. Application cannot start.")
        await prisma.$disconnect()
        process.exit(1)
      }
    }
  }
  
  // Only push the final (successful) schema verification result
  results.push(schemaVerifyResult)
  
  // Final summary
  logSection("Verification Summary")
  
  const allSuccess = results.every((r) => r.success)
  
  if (allSuccess) {
    logSuccess("All database checks passed!")
    logSuccess("Database is ready for application startup.")
    log("\n", colors.reset)
  } else {
    const failedChecks = results.filter((r) => !r.success)
    logError(`\n${failedChecks.length} check(s) failed:`)
    failedChecks.forEach((result) => {
      logError(`  - ${result.message}`)
    })
    await prisma.$disconnect()
    process.exit(1)
  }
  
  await prisma.$disconnect()
  log("\n", colors.reset)
}

// Run the script
main()
  .catch((error) => {
    logError(`\n❌ Fatal error: ${error.message}`)
    console.error(error)
    process.exit(1)
  })

