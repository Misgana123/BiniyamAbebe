// app/api/job-applications/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import JobApplicationModel from '@/models/JobApplication';
import { handleApiError } from '../utils';

// This endpoint is for submitting a new job application.
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();

    // Basic validation
    if (!body.jobId || !body.firstName || !body.lastName || !body.email || !body.resumeUrl) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    // In a real-world scenario, you would handle file uploads here.
    // The 'resumeUrl' and 'coverLetterUrl' would be URLs from a service like AWS S3.
    // For this example, we are trusting the client to send a string (like a filename).

    const newApplication = await JobApplicationModel.create(body);
    return NextResponse.json({ success: true, data: newApplication }, { status: 201 });

  } catch (error) {
    return handleApiError(error, "Failed to submit job application");
  }
}

// This endpoint is for admins to retrieve applications.
// You would add authentication/authorization to protect this route.
export async function GET() {
    try {
        // TODO: Add authentication to ensure only admins can access this
        await dbConnect();
        const applications = await JobApplicationModel.find({}).sort({ createdAt: -1 });
        return NextResponse.json({ success: true, data: applications });
    } catch (error) {
        return handleApiError(error, "Failed to fetch job applications");
    }
}