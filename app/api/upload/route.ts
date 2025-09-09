// app/api/upload/route.ts

import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;
    const purpose = data.get('purpose') as string | null; // e.g., 'generateThumbnail'

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const originalName = file.name.replace(/\.[^/.]+$/, "");
    const sanitizedName = originalName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    
    const uploadDir = path.join(process.cwd(), 'public/uploads');
    await mkdir(uploadDir, { recursive: true });

    // --- Smart Upload Logic ---

    if (purpose === 'generateThumbnail' && file.type.startsWith('image/')) {
      // --- Image with Automatic Thumbnail Generation ---
      const fullSizeFilename = `${sanitizedName}_${uniqueSuffix}_full${path.extname(file.name)}`;
      const thumbnailFilename = `${sanitizedName}_${uniqueSuffix}_thumb.jpg`; // Force jpg for thumbnails

      const fullSizePath = path.join(uploadDir, fullSizeFilename);
      const thumbnailPath = path.join(uploadDir, thumbnailFilename);

      // Save the original full-size image
      await writeFile(fullSizePath, buffer);

      // Use sharp to create and save a thumbnail
      await sharp(buffer)
        .resize(1200, 800, { fit: 'cover' }) // Resize to 400x400
        .jpeg({ quality: 80 }) // Convert to JPEG with good quality
        .toFile(thumbnailPath);

      return NextResponse.json({
        success: true,
        fullSizeUrl: `/uploads/${fullSizeFilename}`,
        thumbnailUrl: `/uploads/${thumbnailFilename}`,
      });

    } else if (purpose === 'generateThumbnailOnly' && file.type.startsWith('image/')) {
      // --- Logic for Resizing an Image to a Thumbnail ---
      const thumbnailFilename = `${sanitizedName}_${uniqueSuffix}_thumb.webp`; // Save as optimized WebP
      const thumbnailPath = path.join(uploadDir, thumbnailFilename);

      // Use sharp to create and save a resized thumbnail
      await sharp(buffer)
        .resize(1200, 800, { fit: 'cover' }) // Resize to 400x400
        .webp({ quality: 80 }) // Convert to WebP with good quality
        .toFile(thumbnailPath);

      // THIS IS THE KEY CHANGE: Return a single `url` pointing to the thumbnail
      return NextResponse.json({
        success: true,
        url: `/uploads/${thumbnailFilename}`,
      });

    } else if (purpose === 'generateHero' && file.type.startsWith('image/')) {
      // --- Logic for Resizing an Image to a Thumbnail ---
      const thumbnailFilename = `${sanitizedName}_${uniqueSuffix}_thumb.webp`; // Save as optimized WebP
      const thumbnailPath = path.join(uploadDir, thumbnailFilename);

      // Use sharp to create and save a resized thumbnail
      await sharp(buffer)
        .resize(1800, 600, { fit: 'cover' }) // Resize to 400x400
        .webp({ quality: 80 }) // Convert to WebP with good quality
        .toFile(thumbnailPath);

      // THIS IS THE KEY CHANGE: Return a single `url` pointing to the thumbnail
      return NextResponse.json({
        success: true,
        url: `/uploads/${thumbnailFilename}`,
      });

    }else if (purpose === 'companyLogo' && file.type.startsWith('image/')) {
      // --- NEW LOGIC for Company Logo Resizing ---
      const filename = `${sanitizedName}_${uniqueSuffix}_logo.webp`; // Save as optimized WebP
      const filePath = path.join(uploadDir, filename);

      // Use sharp to resize the image to 400x400
      await sharp(buffer)
        .resize(400, 400, { 
            fit: 'contain', // Ensures the whole logo is visible without cropping
            background: { r: 255, g: 255, b: 255, alpha: 0 } // Fills extra space with transparency
        })
        .webp({ quality: 80 }) // Convert to modern, efficient format
        .toFile(filePath);

      return NextResponse.json({
        success: true,
        url: `/uploads/${filename}`,
      });

    }else {
      // --- Simple File Upload (for videos or video thumbnails) ---
      const filename = `${sanitizedName}_${uniqueSuffix}${path.extname(file.name)}`;
      const filePath = path.join(uploadDir, filename);
      await writeFile(filePath, buffer);

      return NextResponse.json({
        success: true,
        url: `/uploads/${filename}`,
      });
    }

  } catch (error: any) {
    console.error("Upload Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}