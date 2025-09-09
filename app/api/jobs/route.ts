import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import JobModel from '@/models/Job';
import { handleApiError } from '../utils';

export async function GET() {
  try {
    await dbConnect();
    // Consider sorting: .sort({ postDate: -1 })
    const jobs = await JobModel.find({}).sort({ postDate: -1 });
    return NextResponse.json({ success: true, data: jobs });
  } catch (error) {
    return handleApiError(error, "Failed to fetch jobs");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for body
    if (body.postDate && typeof body.postDate === 'string') {
      body.postDate = new Date(body.postDate);
    }
    if (body.deadline && typeof body.deadline === 'string') {
      body.deadline = new Date(body.deadline);
    }
    const newJob = await JobModel.create(body);
    return NextResponse.json({ success: true, data: newJob }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create job");
  }
}