// app/api/hero-slides/[slideId]/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import HeroSlideModel from '@/models/HeroSlide';
import { handleApiError } from '../../utils';

export async function PUT(request: Request, { params }: { params: { slideId: string } }) {
  try {
    await dbConnect();
    const body = await request.json();
    const updatedSlide = await HeroSlideModel.findOneAndUpdate({ slideId: params.slideId }, body, { new: true });
    if (!updatedSlide) {
      return NextResponse.json({ success: false, error: "Slide not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedSlide });
  } catch (error) {
    return handleApiError(error, `Failed to update slide ${params.slideId}`);
  }
}

export async function DELETE(request: Request, { params }: { params: { slideId: string } }) {
  try {
    await dbConnect();
    const deletedSlide = await HeroSlideModel.findOneAndDelete({ slideId: params.slideId });
    if (!deletedSlide) {
      return NextResponse.json({ success: false, error: "Slide not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Slide deleted successfully" });
  } catch (error) {
    return handleApiError(error, `Failed to delete slide ${params.slideId}`);
  }
}