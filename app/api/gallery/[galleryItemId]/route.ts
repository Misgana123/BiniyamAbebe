import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import GalleryItemModel from '@/models/GalleryItem';
import { handleApiError } from '../../utils';

interface Params {
  params: { galleryItemId: string };
}

export async function GET(request: Request, { params }: { params: { galleryItemId: string } }) {
  const { galleryItemId } = params;
  try {
    await dbConnect();
    const item = await GalleryItemModel.findOne({ galleryItemId });
    if (!item) {
      return NextResponse.json({ success: false, error: "Gallery item not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    return handleApiError(error, `Failed to fetch gallery item ${galleryItemId}`);
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { galleryItemId } = params;
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for the body
    const updatedItem = await GalleryItemModel.findOneAndUpdate({ galleryItemId }, body, { new: true, runValidators: true });
    if (!updatedItem) {
      return NextResponse.json({ success: false, error: "Gallery item not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedItem });
  } catch (error) {
    return handleApiError(error, `Failed to update gallery item ${galleryItemId}`);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const { galleryItemId } = params;
  try {
    await dbConnect();
    const deletedItem = await GalleryItemModel.findOneAndDelete({ galleryItemId });
    if (!deletedItem) {
      return NextResponse.json({ success: false, error: "Gallery item not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Gallery item deleted successfully" });
  } catch (error) {
    return handleApiError(error, `Failed to delete gallery item ${galleryItemId}`);
  }
}