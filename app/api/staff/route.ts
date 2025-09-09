import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import StaffMemberModel from '@/models/StaffMember';
import { handleApiError } from '../utils';

export async function GET() {
  try {
    await dbConnect();
    const staffMembers = await StaffMemberModel.find({});
    return NextResponse.json({ success: true, data: staffMembers });
  } catch (error) {
    return handleApiError(error, "Failed to fetch staff members");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for body
    const newStaffMember = await StaffMemberModel.create(body);
    return NextResponse.json({ success: true, data: newStaffMember }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create staff member");
  }
}