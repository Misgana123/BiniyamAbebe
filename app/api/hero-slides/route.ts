// app/api/hero-slides/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import HeroSlideModel from '@/models/HeroSlide';
import { handleApiError } from '../utils';

export async function GET() {
  try {
    await dbConnect();
    const slides = await HeroSlideModel.find({}).sort({ order: 'asc' });
    return NextResponse.json({ success: true, data: slides });
  } catch (error) {
    return handleApiError(error, "Failed to fetch hero slides");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const newSlide = await HeroSlideModel.create(body);
    return NextResponse.json({ success: true, data: newSlide }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create hero slide");
  }
}