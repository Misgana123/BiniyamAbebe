// app/api/sectors/[sectorId]/route.ts

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import SectorModel from '@/models/Sector';
import { handleApiError } from '../../utils';

// The second argument's type defines the shape of the destructured object
export async function GET(
  request: Request,
  { params }: { params: { sectorId: string } } // <--- CORRECT
) {
  const { sectorId } = params; // This now works correctly
  try {
    await dbConnect();
    const sector = await SectorModel.findOne({ sectorId: sectorId });
    if (!sector) {
      return NextResponse.json({ success: false, error: "Sector not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: sector });
  } catch (error) {
    return handleApiError(error, `Failed to fetch sector ${sectorId}`);
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { sectorId: string } } // <--- CORRECT
) {
  const { sectorId } = params;
  try {
    await dbConnect();
    const body = await request.json();
    const updatedSector = await SectorModel.findOneAndUpdate({ sectorId: sectorId }, body, { new: true, runValidators: true });
    if (!updatedSector) {
      return NextResponse.json({ success: false, error: "Sector not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedSector });
  } catch (error) {
    return handleApiError(error, `Failed to update sector ${sectorId}`);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { sectorId: string } } // <--- CORRECT
) {
  const { sectorId } = params;
  try {
    await dbConnect();
    const deletedSector = await SectorModel.findOneAndDelete({ sectorId: sectorId });
    if (!deletedSector) {
      return NextResponse.json({ success: false, error: "Sector not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Sector deleted successfully" });
  } catch (error) {
    return handleApiError(error, `Failed to delete sector ${sectorId}`);
  }
}