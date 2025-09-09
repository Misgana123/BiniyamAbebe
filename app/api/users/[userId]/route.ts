// app/api/users/[userId]/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import AdminUserModel from '@/models/AdminUser';
import { handleApiError } from '../../utils';

export async function GET(request: Request, { params }: { params: { userId: string } }) {
  try {
    await dbConnect();
    const user = await AdminUserModel.findById(params.userId).select('-password');
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    return handleApiError(error, `Failed to fetch user ${params.userId}`);
  }
}

export async function PUT(request: Request, { params }: { params: { userId: string } }) {
  try {
    await dbConnect();
    const body = await request.json();
    // Prevent password from being updated this way
    delete body.password;
    const updatedUser = await AdminUserModel.findByIdAndUpdate(params.userId, body, { new: true, runValidators: true }).select('-password');
    if (!updatedUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedUser });
  } catch (error) {
    return handleApiError(error, `Failed to update user ${params.userId}`);
  }
}

export async function DELETE(request: Request, { params }: { params: { userId: string } }) {
  try {
    await dbConnect();
    const deletedUser = await AdminUserModel.findByIdAndDelete(params.userId);
    if (!deletedUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    return handleApiError(error, `Failed to delete user ${params.userId}`);
  }
}