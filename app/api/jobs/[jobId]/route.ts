import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import JobModel from '@/models/Job';
import { handleApiError } from '../../utils';

interface Params {
  params: { jobId: string };
}

export async function GET(request: Request, { params }: { params: { jobId: string } }) {
  const { jobId } = params;
  try {
    await dbConnect();
    const job = await JobModel.findOne({ jobId: jobId });
    // Optional: Populate company details if companyId is an ObjectId ref
    // const job = await JobModel.findOne({ jobId: jobId }).populate('companyId');
    if (!job) {
      return NextResponse.json({ success: false, error: "Job not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: job });
  } catch (error) {
    return handleApiError(error, `Failed to fetch job ${jobId}`);
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { jobId } = params;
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
    const updatedJob = await JobModel.findOneAndUpdate({ jobId: jobId }, body, { new: true, runValidators: true });
    if (!updatedJob) {
      return NextResponse.json({ success: false, error: "Job not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedJob });
  } catch (error) {
    return handleApiError(error, `Failed to update job ${jobId}`);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const { jobId } = params;
  try {
    await dbConnect();
    const deletedJob = await JobModel.findOneAndDelete({ jobId: jobId });
    if (!deletedJob) {
      return NextResponse.json({ success: false, error: "Job not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Job deleted successfully" });
  } catch (error) {
    return handleApiError(error, `Failed to delete job ${jobId}`);
  }
}