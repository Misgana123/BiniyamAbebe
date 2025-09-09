import { NextResponse, NextRequest } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import SiteContentModel from '@/models/SiteContent';
import { handleApiError } from '../utils';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    // Allow filtering by a key prefix, e.g., /api/site-content?key_prefix=about_us
    const { searchParams } = new URL(request.url);
    const keyPrefix = searchParams.get('key_prefix');

    const query = keyPrefix ? { key: { $regex: `^${keyPrefix}`, $options: 'i' } } : {};

    const content = await SiteContentModel.find(query);
    return NextResponse.json({ success: true, data: content });
  } catch (error) {
    return handleApiError(error, "Failed to fetch site content");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation
    const newContent = await SiteContentModel.create(body);
    return NextResponse.json({ success: true, data: newContent }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create site content");
  }
}