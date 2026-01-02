#!/usr/bin/env node
/**
 * Startup script that runs database checks before starting the application
 * Works for both development and production
 */

const { execSync, spawn } = require("child_process")
const path = require("path")
const fs = require("fs")

// Load environment variables from .env files
// Next.js loads .env.local automatically, but we need to ensure PORT is available
function loadEnvFile(filePath) {
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, "utf8")
    const lines = content.split("\n")
    lines.forEach((line) => {
      const trimmed = line.trim()
      if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
        const [key, ...valueParts] = trimmed.split("=")
        const value = valueParts.join("=").trim()
        // Remove quotes if present
        const cleanValue = value.replace(/^["']|["']$/g, "")
        if (key && !process.env[key]) {
          process.env[key] = cleanValue
        }
      }
    })
  }
}

// Load .env.local first (highest priority), then .env
loadEnvFile(path.join(process.cwd(), ".env.local"))
loadEnvFile(path.join(process.cwd(), ".env"))

const isProduction = process.env.NODE_ENV === "production"

// Set PORT default to 3000 if not specified
if (!process.env.PORT) {
  process.env.PORT = "3000"
}

console.log("\n🚀 Starting application with database verification...")
console.log(`Mode: ${isProduction ? "PRODUCTION" : "DEVELOPMENT"}`)
console.log(`Port: ${process.env.PORT}\n`)

// Check if tsx is available, if not install it
try {
  require.resolve("tsx")
} catch (e) {
  console.log("📦 Installing tsx for running TypeScript scripts...")
  try {
    execSync("npm install --save-dev tsx", { stdio: "inherit" })
  } catch (error) {
    console.error("❌ Failed to install tsx. Please run: npm install --save-dev tsx")
    process.exit(1)
  }
}

// Run database check script
console.log("🔍 Running database connectivity and schema checks...\n")

try {
  execSync("npx tsx scripts/check-db.ts", {
    stdio: "inherit",
    cwd: process.cwd(),
    env: { ...process.env },
  })
  console.log("\n✅ Database checks passed. Starting application...\n")
} catch (error) {
  console.error("\n❌ Database checks failed. Application will not start.")
  process.exit(1)
}

// Start the application directly using the next binary to avoid npm script loop
const nextCommand = isProduction ? "start" : "dev"
let args = process.argv.slice(2) // Pass through any additional arguments

// Explicitly pass PORT to Next.js if not already in args
const portValue = process.env.PORT || "3000"
const hasPortArg = args.some((arg, i) => 
  (arg === "-p" || arg === "--port") || 
  (i > 0 && (args[i - 1] === "-p" || args[i - 1] === "--port"))
)

if (!hasPortArg) {
  args.push("-p", portValue)
}

console.log(`🚀 Starting Next.js (next ${nextCommand}) on port ${portValue}...\n`)

// On Windows, use the .cmd file with shell: true, or use node to run the JS file directly
// This avoids calling npm run which would trigger the script again
let app

if (process.platform === "win32") {
  // On Windows, try using node to run the next binary JS file directly
  const nextModulePath = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next")
  
  if (fs.existsSync(nextModulePath)) {
    // Use node to run the next.js file directly
    app = spawn("node", [nextModulePath, nextCommand, ...args], {
      stdio: "inherit",
      shell: false,
      env: { ...process.env },
      cwd: process.cwd(),
    })
  } else {
    // Fallback: use npx but with explicit next command to avoid npm script
    app = spawn("npx", ["--yes", "next", nextCommand, ...args], {
      stdio: "inherit",
      shell: true,
      env: { ...process.env },
      cwd: process.cwd(),
    })
  }
} else {
  // On Unix-like systems, use the binary directly
  const nextBinPath = path.join(process.cwd(), "node_modules", ".bin", "next")
  if (fs.existsSync(nextBinPath)) {
    app = spawn(nextBinPath, [nextCommand, ...args], {
      stdio: "inherit",
      shell: false,
      env: { ...process.env },
      cwd: process.cwd(),
    })
  } else {
    app = spawn("npx", ["--yes", "next", nextCommand, ...args], {
      stdio: "inherit",
      shell: true,
      env: { ...process.env },
      cwd: process.cwd(),
    })
  }
}

app.on("error", (error) => {
  console.error(`❌ Failed to start application: ${error.message}`)
  console.error("Trying fallback method with npx...")
  
  // Final fallback: use npx
  const fallbackApp = spawn("npx", ["--yes", "next", nextCommand, ...args], {
    stdio: "inherit",
    shell: true,
    env: { ...process.env },
    cwd: process.cwd(),
  })
  
  fallbackApp.on("error", (fallbackError) => {
    console.error(`❌ Fallback also failed: ${fallbackError.message}`)
    process.exit(1)
  })
  
  fallbackApp.on("exit", (code) => {
    process.exit(code || 0)
  })
})

app.on("exit", (code) => {
  process.exit(code || 0)
})

// Handle process signals
process.on("SIGINT", () => {
  app.kill("SIGINT")
  process.exit(0)
})

process.on("SIGTERM", () => {
  app.kill("SIGTERM")
  process.exit(0)
})
