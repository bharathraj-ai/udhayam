# Cloudinary Image Upload Script

This script uploads all images from the project directory to Cloudinary.

## Prerequisites

1. **Cloudinary Account**: You need a Cloudinary account with API credentials
2. **Environment Variables**: Set the following environment variables:
   - `CLOUDINARY_CLOUD_NAME` - Your Cloudinary cloud name
   - `CLOUDINARY_API_KEY` - Your Cloudinary API key
   - `CLOUDINARY_API_SECRET` - Your Cloudinary API secret

## Setup

1. Add your Cloudinary credentials to your `.env` file:
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

2. Make sure you have the `cloudinary` package installed (already in dependencies)

## Usage

Run the upload script:

```bash
npm run upload:images
```

Or directly with tsx:

```bash
tsx scripts/upload-images-to-cloudinary.ts
```

## What it does

1. **Scans for images**: Recursively finds all image files in:
   - `public/` directory
   - `pics/` directory

2. **Supported formats**: 
   - `.jpg`, `.jpeg`, `.png`, `.avif`, `.webp`, `.gif`, `.svg`

3. **Uploads to Cloudinary**: 
   - Images from `public/` → `udhayam/images/public/`
   - Images from `pics/` → `udhayam/images/pics/`

4. **Creates mapping file**: 
   - Saves `cloudinary-image-mappings.json` in the project root
   - Contains local paths and Cloudinary URLs for reference

## Output

The script will:
- Show progress for each image upload
- Display a summary at the end
- Create `cloudinary-image-mappings.json` with all uploaded image mappings

## Example Output

```
Starting image upload to Cloudinary...

Found 15 image(s) to upload:

1. public/favicon.png
2. public/logo.jpg
3. public/logo.avif
...

Uploading: favicon.png...
✓ Uploaded: favicon.png -> https://res.cloudinary.com/...

==================================================
Upload Summary:
Total images: 15
Successfully uploaded: 15
Failed: 0

Mapping saved to: /path/to/project/cloudinary-image-mappings.json
==================================================
```

## Notes

- The script includes a 500ms delay between uploads to avoid rate limiting
- Images are uploaded with `overwrite: true` so re-running will update existing images
- Failed uploads are logged but don't stop the process
- The mapping file can be used to update image references in your codebase

