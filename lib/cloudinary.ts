import { v2 as cloudinary } from "cloudinary"
import { Readable } from "stream"

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Validate Cloudinary configuration
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  console.warn("Warning: Cloudinary credentials are not set. Image/video uploads will fail.")
}

export interface UploadOptions {
  folder?: string
  resourceType?: "image" | "video" | "raw" | "auto"
  transformation?: any[]
  format?: string
  quality?: string | number
  width?: number
  height?: number
  crop?: string
  publicId?: string
  overwrite?: boolean
  invalidate?: boolean
}

export interface UploadResult {
  public_id: string
  secure_url: string
  url: string
  format: string
  width?: number
  height?: number
  bytes: number
  resource_type: string
  created_at: string
}

/**
 * Upload an image to Cloudinary
 * @param file - File buffer, base64 string, or file path
 * @param options - Upload options
 * @returns Upload result with URLs and metadata
 */
export async function uploadImage(
  file: Buffer | string,
  options: UploadOptions = {}
): Promise<UploadResult> {
  try {
    const uploadOptions: any = {
      resource_type: "image",
      folder: options.folder || "udhyam/images",
      overwrite: options.overwrite ?? true,
      invalidate: options.invalidate ?? true,
      ...options,
    }

    // Remove undefined options
    Object.keys(uploadOptions).forEach((key) => {
      if (uploadOptions[key] === undefined) {
        delete uploadOptions[key]
      }
    })

    const result = await cloudinary.uploader.upload(file as string, uploadOptions)
    return result as UploadResult
  } catch (error: any) {
    console.error("Error uploading image to Cloudinary:", error)
    throw new Error(`Failed to upload image: ${error.message}`)
  }
}

/**
 * Upload a video to Cloudinary
 * @param file - File buffer, base64 string, or file path
 * @param options - Upload options
 * @returns Upload result with URLs and metadata
 */
export async function uploadVideo(
  file: Buffer | string,
  options: UploadOptions = {}
): Promise<UploadResult> {
  try {
    const uploadOptions: any = {
      resource_type: "video",
      folder: options.folder || "udhyam/videos",
      overwrite: options.overwrite ?? true,
      invalidate: options.invalidate ?? true,
      ...options,
    }

    // Remove undefined options
    Object.keys(uploadOptions).forEach((key) => {
      if (uploadOptions[key] === undefined) {
        delete uploadOptions[key]
      }
    })

    const result = await cloudinary.uploader.upload(file as string, uploadOptions)
    return result as UploadResult
  } catch (error: any) {
    console.error("Error uploading video to Cloudinary:", error)
    throw new Error(`Failed to upload video: ${error.message}`)
  }
}

/**
 * Upload a file (auto-detect type)
 * @param file - File buffer, base64 string, or file path
 * @param options - Upload options
 * @returns Upload result with URLs and metadata
 */
export async function uploadFile(
  file: Buffer | string,
  options: UploadOptions = {}
): Promise<UploadResult> {
  const resourceType = options.resourceType || "auto"
  if (resourceType === "video") {
    return uploadVideo(file, options)
  } else if (resourceType === "image") {
    return uploadImage(file, options)
  } else {
    // Auto-detect or use image as default
    return uploadImage(file, options)
  }
}

/**
 * Delete a file from Cloudinary
 * @param publicId - Public ID of the file to delete
 * @param resourceType - Type of resource (image, video, raw)
 * @returns Deletion result
 */
export async function deleteFile(
  publicId: string,
  resourceType: "image" | "video" | "raw" = "image"
): Promise<any> {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    })
    return result
  } catch (error: any) {
    console.error("Error deleting file from Cloudinary:", error)
    throw new Error(`Failed to delete file: ${error.message}`)
  }
}

/**
 * Generate a Cloudinary URL with transformations
 * @param publicId - Public ID of the file
 * @param options - Transformation options
 * @returns Transformed URL
 */
export function getCloudinaryUrl(publicId: string, options: UploadOptions = {}): string {
  const transformation: any = {
    fetch_format: 'auto',
    quality: options.quality || 'auto:best',
  }

  if (options.width) transformation.width = options.width
  if (options.height) transformation.height = options.height
  if (options.crop) transformation.crop = options.crop
  if (options.format) transformation.format = options.format
  if (options.transformation) {
    transformation.transformation = options.transformation
  }

  return cloudinary.url(publicId, {
    secure: true,
    ...transformation,
  })
}

export function getOptimizedImageUrl(url: string, width?: number, quality: string | number = 'auto:best'): string {
  if (!url.includes('cloudinary.com')) return url
  
  const publicId = extractPublicId(url)
  if (!publicId) return url
  
  return getCloudinaryUrl(publicId, { width, quality })
}

/**
 * Convert file buffer to base64 string for Cloudinary upload
 * @param buffer - File buffer
 * @param mimeType - MIME type of the file
 * @returns Base64 data URI string
 */
export function bufferToBase64(buffer: Buffer, mimeType: string): string {
  const base64 = buffer.toString("base64")
  return `data:${mimeType};base64,${base64}`
}

/**
 * Extract public ID from Cloudinary URL
 * @param url - Cloudinary URL
 * @returns Public ID or null
 */
export function extractPublicId(url: string): string | null {
  try {
    const match = url.match(/\/v\d+\/(.+)\.(jpg|jpeg|png|gif|webp|mp4|mov|avi|webm)/i)
    if (match && match[1]) {
      return match[1]
    }
    // Try to extract from URL path
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split("/")
    const publicIdIndex = pathParts.findIndex((part) => part.match(/^v\d+$/))
    if (publicIdIndex !== -1 && pathParts[publicIdIndex + 1]) {
      return pathParts.slice(publicIdIndex + 1).join("/").replace(/\.[^/.]+$/, "")
    }
    return null
  } catch (error) {
    return null
  }
}

/**
 * Generate Cloudinary folder path for event images based on participation type
 * @param participationType - "Solo" or "Team"
 * @param eventId - Event ID (optional, used when event already exists)
 * @returns Folder path string following pattern "udhyam/events/{solo|team}/{eventId}"
 */
export function getEventImageFolderPath(
  participationType: "Solo" | "Team",
  eventId?: number | string
): string {
  const typeFolder = participationType.toLowerCase()
  if (eventId !== undefined && eventId !== null) {
    return `udhyam/events/${typeFolder}/${eventId}`
  }
  return `udhyam/events/${typeFolder}`
}

export default cloudinary





