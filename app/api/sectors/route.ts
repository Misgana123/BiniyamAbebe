import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import SectorModel from '@/models/Sector';
import { handleApiError } from '../utils';

export async function GET() {
  try {
    await dbConnect();
    const sectors = await SectorModel.find({});
    return NextResponse.json({ success: true, data: sectors });
  } catch (error) {
    return handleApiError(error, "Failed to fetch sectors");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for body
    const newSector = await SectorModel.create(body);
    return NextResponse.json({ success: true, data: newSector }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create sector");
  }
}