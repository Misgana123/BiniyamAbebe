import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import BlogPostModel from '@/models/BlogPost';
import { handleApiError } from '../utils';

export async function GET() {
  try {
    await dbConnect();
    // Consider sorting by date: .sort({ date: -1 })
    const blogPosts = await BlogPostModel.find({}).sort({ date: -1 });
    return NextResponse.json({ success: true, data: blogPosts });
  } catch (error) {
    return handleApiError(error, "Failed to fetch blog posts");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for body
    // Ensure date is handled correctly (e.g., convert string to Date if needed)
    if (body.date && typeof body.date === 'string') {
      body.date = new Date(body.date);
    }
    const newBlogPost = await BlogPostModel.create(body);
    return NextResponse.json({ success: true, data: newBlogPost }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create blog post");
  }
}