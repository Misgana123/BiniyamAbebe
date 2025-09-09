import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import StaffMemberModel from '@/models/StaffMember';
import { handleApiError } from '../../utils';

interface Params {
  params: { staffId: string };
}

export async function GET(request: Request, { params }: { params: { staffId: string } }) {
  const { staffId } = params;
  try {
    await dbConnect();
    const staffMember = await StaffMemberModel.findOne({ staffId: staffId });
    if (!staffMember) {
      return NextResponse.json({ success: false, error: "Staff member not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: staffMember });
  } catch (error) {
    return handleApiError(error, `Failed to fetch staff member ${staffId}`);
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { staffId } = params;
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for body
    const updatedStaffMember = await StaffMemberModel.findOneAndUpdate({ staffId: staffId }, body, { new: true, runValidators: true });
    if (!updatedStaffMember) {
      return NextResponse.json({ success: false, error: "Staff member not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedStaffMember });
  } catch (error) {
    return handleApiError(error, `Failed to update staff member ${staffId}`);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const { staffId } = params;
  try {
    await dbConnect();
    const deletedStaffMember = await StaffMemberModel.findOneAndDelete({ staffId: staffId });
    if (!deletedStaffMember) {
      return NextResponse.json({ success: false, error: "Staff member not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Staff member deleted successfully" });
  } catch (error) {
    return handleApiError(error, `Failed to delete staff member ${staffId}`);
  }
}