import { v2 as cloudinary } from "cloudinary"
import * as fs from "fs"
import * as path from "path"
import * as dotenv from "dotenv"

// Load environment variables from .env file
dotenv.config()

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Validate configuration
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  console.error("Error: Cloudinary credentials are not set in environment variables.")
  console.error("Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET")
  process.exit(1)
}

interface ImageMapping {
  localPath: string
  cloudinaryUrl: string
  publicId: string
  format: string
  uploadedAt: string
}

// Image extensions to upload
const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".avif", ".webp", ".gif", ".svg"]

// Get project root directory
const PROJECT_ROOT = process.cwd()

// Directories to scan for images
const IMAGE_DIRECTORIES = [
  path.join(PROJECT_ROOT, "public"),
  path.join(PROJECT_ROOT, "pics"),
]

// Function to get all image files recursively
function getAllImageFiles(dir: string, fileList: string[] = []): string[] {
  if (!fs.existsSync(dir)) {
    return fileList
  }

  const files = fs.readdirSync(dir)

  files.forEach((file) => {
    const filePath = path.join(dir, file)
    const stat = fs.statSync(filePath)

    if (stat.isDirectory()) {
      getAllImageFiles(filePath, fileList)
    } else {
      const ext = path.extname(file).toLowerCase()
      if (IMAGE_EXTENSIONS.includes(ext)) {
        fileList.push(filePath)
      }
    }
  })

  return fileList
}

// Function to upload a single image
async function uploadImage(filePath: string): Promise<ImageMapping | null> {
  try {
    const fileName = path.basename(filePath)
    const ext = path.extname(fileName).toLowerCase()
    const nameWithoutExt = path.basename(fileName, ext)
    
    // Determine folder based on file location
    let folder = "udhayam/images"
    if (filePath.includes("public")) {
      folder = "udhayam/images/public"
    } else if (filePath.includes("pics")) {
      folder = "udhayam/images/pics"
    }

    // Read file
    const fileBuffer = fs.readFileSync(filePath)
    
    // Convert to base64 for Cloudinary
    const base64 = fileBuffer.toString("base64")
    const mimeType = ext === ".svg" ? "image/svg+xml" : 
                     ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" :
                     ext === ".png" ? "image/png" :
                     ext === ".avif" ? "image/avif" :
                     ext === ".webp" ? "image/webp" :
                     ext === ".gif" ? "image/gif" : "image/png"
    
    const dataUri = `data:${mimeType};base64,${base64}`

    console.log(`Uploading: ${fileName}...`)

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: folder,
      public_id: nameWithoutExt,
      overwrite: true,
      invalidate: true,
      resource_type: "image",
    })

    console.log(`✓ Uploaded: ${fileName} -> ${result.secure_url}`)

    return {
      localPath: filePath,
      cloudinaryUrl: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      uploadedAt: new Date().toISOString(),
    }
  } catch (error: any) {
    console.error(`✗ Failed to upload ${filePath}:`, error.message)
    return null
  }
}

// Main function
async function main() {
  console.log("Starting image upload to Cloudinary...\n")

  // Get all image files
  let allImages: string[] = []
  for (const dir of IMAGE_DIRECTORIES) {
    const images = getAllImageFiles(dir)
    allImages = allImages.concat(images)
  }

  if (allImages.length === 0) {
    console.log("No images found to upload.")
    return
  }

  console.log(`Found ${allImages.length} image(s) to upload:\n`)
  allImages.forEach((img, index) => {
    console.log(`${index + 1}. ${path.relative(process.cwd(), img)}`)
  })
  console.log()

  // Upload all images
  const mappings: ImageMapping[] = []
  let successCount = 0
  let failCount = 0

  for (let i = 0; i < allImages.length; i++) {
    const filePath = allImages[i]
    const mapping = await uploadImage(filePath)
    
    if (mapping) {
      mappings.push(mapping)
      successCount++
    } else {
      failCount++
    }

    // Add a small delay to avoid rate limiting
    if (i < allImages.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }

  // Save mapping to JSON file
  const mappingPath = path.join(PROJECT_ROOT, "cloudinary-image-mappings.json")
  fs.writeFileSync(mappingPath, JSON.stringify(mappings, null, 2))

  console.log("\n" + "=".repeat(50))
  console.log("Upload Summary:")
  console.log(`Total images: ${allImages.length}`)
  console.log(`Successfully uploaded: ${successCount}`)
  console.log(`Failed: ${failCount}`)
  console.log(`\nMapping saved to: ${mappingPath}`)
  console.log("=".repeat(50))
}

// Run the script
main().catch((error) => {
  console.error("Fatal error:", error)
  process.exit(1)
})

