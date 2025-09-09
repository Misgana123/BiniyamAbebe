// app/api/users/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import AdminUserModel from '@/models/AdminUser';
import { handleApiError } from '../utils';

export async function GET() {
  try {
    await dbConnect();
    // Exclude password from the response
    const users = await AdminUserModel.find({}).select('-password');
    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    return handleApiError(error, "Failed to fetch users");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    // In a real app, you would hash the password here before saving
    // For now, we'll assume the model's pre-save hook handles it.
    const newUser = await AdminUserModel.create(body);
    const userResponse = newUser.toObject();
    delete userResponse.password; // Ensure password is not sent back
    return NextResponse.json({ success: true, data: userResponse }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create user");
  }
}