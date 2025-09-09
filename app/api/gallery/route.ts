import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import GalleryItemModel from '@/models/GalleryItem';
import { handleApiError } from '../utils'; // Your shared error handler

export async function GET() {
  try {
    await dbConnect();
    // Sort by creation date to show newest items first
    const galleryItems = await GalleryItemModel.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: galleryItems });
  } catch (error) {
    return handleApiError(error, "Failed to fetch gallery items");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for the body
    const newGalleryItem = await GalleryItemModel.create(body);
    return NextResponse.json({ success: true, data: newGalleryItem }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create gallery item");
  }
}