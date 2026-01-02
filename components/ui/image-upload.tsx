"use client"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Upload, X, Loader2, ImageIcon, AlertCircle } from "lucide-react"

interface ImageUploadProps {
  currentImage?: string
  participationType: "Solo" | "Team"
  eventId?: number
  onUploadSuccess: (url: string) => void
  onUploadError: (error: string) => void
}

export function ImageUpload({
  currentImage,
  participationType,
  eventId,
  onUploadSuccess,
  onUploadError,
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentImage || null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      const errorMsg = "Please select an image file"
      setError(errorMsg)
      onUploadError(errorMsg)
      return
    }

    // Max file size: 10MB
    if (file.size > 10 * 1024 * 1024) {
      const errorMsg = "Image size must be less than 10MB"
      setError(errorMsg)
      onUploadError(errorMsg)
      return
    }

    setError(null)
    setUploading(true)
    setProgress(10)

    // Create local preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    try {
      setProgress(30)

      // Build folder path based on participation type and event ID
      const typeFolder = participationType.toLowerCase()
      const folder = eventId 
        ? `udhyam/events/${typeFolder}/${eventId}`
        : `udhyam/events/${typeFolder}`

      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", folder)
      formData.append("resourceType", "image")

      setProgress(50)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      setProgress(80)

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Upload failed")
      }

      setProgress(100)
      onUploadSuccess(result.data.url)
    } catch (err: any) {
      const errorMsg = err.message || "Failed to upload image"
      setError(errorMsg)
      onUploadError(errorMsg)
      // Retain previous image on failure
      if (currentImage) {
        setPreview(currentImage)
      }
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }, [participationType, eventId, currentImage, onUploadSuccess, onUploadError])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleUpload(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      handleUpload(file)
    }
  }

  const handleRemove = () => {
    setPreview(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    onUploadSuccess("")
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {preview ? (
        <div className="relative rounded-lg overflow-hidden border border-border">
          <img
            src={preview}
            alt="Event preview"
            className="w-full h-48 object-cover"
          />
          {uploading && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <div className="text-center text-white">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                <p className="text-sm">Uploading... {progress}%</p>
              </div>
            </div>
          )}
          {!uploading && (
            <div className="absolute top-2 right-2 flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClick}
                className="bg-white/90 hover:bg-white"
              >
                <Upload className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRemove}
                className="bg-white/90 hover:bg-white"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
            transition-colors duration-200
            ${isDragging 
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950" 
              : "border-border hover:border-blue-400 hover:bg-muted/50"
            }
            ${uploading ? "pointer-events-none opacity-50" : ""}
          `}
        >
          {uploading ? (
            <div className="text-center">
              <Loader2 className="w-10 h-10 animate-spin mx-auto mb-2 text-blue-500" />
              <p className="text-sm text-muted-foreground">Uploading... {progress}%</p>
            </div>
          ) : (
            <>
              <ImageIcon className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground mb-1">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">
                PNG, JPG, GIF up to 10MB
              </p>
            </>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-red-600 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
