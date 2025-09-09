// app/api/site-content/[key]/route.ts

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import SiteContentModel from '@/models/SiteContent';
import { handleApiError } from '../../utils';

interface Context {
  params: { key: string };
}

export async function GET(request: Request, { params }: { params: { key: string } }) {
  const { key } = params;
  try {
    await dbConnect();
    const item = await SiteContentModel.findOne({ key });
    if (!item) {
      return NextResponse.json({ success: false, error: "Site content not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    return handleApiError(error, `Failed to fetch site content for key: ${key}`);
  }
}

export async function PUT(request: Request, context: Context) {
    const { key } = context.params;
    try {
      await dbConnect();
      const body = await request.json();
      
      // Using findOneAndUpdate with upsert: true.
      // If a document with `key` exists, it will be updated.
      // If it does not exist, a new one will be created.
      const updatedItem = await SiteContentModel.findOneAndUpdate(
        { key }, 
        body, // The body should contain the full document structure { key, title, content }
        { new: true, runValidators: true, upsert: true }
      );

      if (!updatedItem) {
        // This case should theoretically not be hit with upsert, but it's good practice.
        return NextResponse.json({ success: false, error: "Could not update or create site content" }, { status: 500 });
      }
      return NextResponse.json({ success: true, data: updatedItem });
    } catch (error) {
      return handleApiError(error, `Failed to update site content for key: ${key}`);
    }
}

export async function DELETE(request: Request, context: Context) {
    const { key } = context.params;
    try {
      await dbConnect();
      const deletedItem = await SiteContentModel.findOneAndDelete({ key });
      if (!deletedItem) {
        return NextResponse.json({ success: false, error: "Site content not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, message: "Site content deleted successfully" });
    } catch (error) {
      return handleApiError(error, `Failed to delete site content for key: ${key}`);
    }
}