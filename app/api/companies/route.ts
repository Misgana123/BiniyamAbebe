import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import CompanyModel from '@/models/Company';
import { handleApiError } from '../utils'; // Adjust path

export async function GET() {
  try {
    await dbConnect();
    const companies = await CompanyModel.find({});
    return NextResponse.json({ success: true, data: companies });
  } catch (error) {
    return handleApiError(error, "Failed to fetch companies");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    // Add Zod validation for body here
    const newCompany = await CompanyModel.create(body);
    return NextResponse.json({ success: true, data: newCompany }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create company");
  }
}