import { NextRequest, NextResponse } from "next/server"
import { uploadFile, bufferToBase64, UploadOptions } from "@/lib/cloudinary"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const folder = formData.get("folder") as string | null
    const resourceType = (formData.get("resourceType") as "image" | "video" | "auto") || "auto"
    const publicId = formData.get("publicId") as string | null

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Convert File to buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Convert to base64 for Cloudinary
    const base64 = bufferToBase64(buffer, file.type)

    // Prepare upload options
    const uploadOptions: UploadOptions = {
      folder: folder || undefined,
      resourceType: resourceType === "auto" ? undefined : resourceType,
      publicId: publicId || undefined,
    }

    // Upload to Cloudinary
    const result = await uploadFile(base64, uploadOptions)

    return NextResponse.json(
      {
        success: true,
        data: {
          publicId: result.public_id,
          url: result.secure_url,
          format: result.format,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
          resourceType: result.resource_type,
        },
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error uploading file:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to upload file" },
      { status: 500 }
    )
  }
}

// DELETE endpoint to remove files from Cloudinary
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const publicId = searchParams.get("publicId")
    const resourceType = (searchParams.get("resourceType") as "image" | "video" | "raw") || "image"

    if (!publicId) {
      return NextResponse.json({ error: "No publicId provided" }, { status: 400 })
    }

    const { deleteFile } = await import("@/lib/cloudinary")
    const result = await deleteFile(publicId, resourceType)

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error deleting file:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete file" },
      { status: 500 }
    )
  }
}





