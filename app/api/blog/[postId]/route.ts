import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import BlogPostModel from '@/models/BlogPost';
import { handleApiError } from '../../utils';

interface Params {
  params: { postId: string };
}

export async function GET(request: Request, { params }: { params: { postId: string } }) {
  const { postId } = params;
  try {
    await dbConnect();
    const blogPost = await BlogPostModel.findOne({ postId: postId });
    if (!blogPost) {
      return NextResponse.json({ success: false, error: "Blog post not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: blogPost });
  } catch (error) {
    return handleApiError(error, `Failed to fetch blog post ${postId}`);
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { postId } = params;
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for body
    if (body.date && typeof body.date === 'string') {
      body.date = new Date(body.date);
    }
    const updatedBlogPost = await BlogPostModel.findOneAndUpdate({ postId: postId }, body, { new: true, runValidators: true });
    if (!updatedBlogPost) {
      return NextResponse.json({ success: false, error: "Blog post not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedBlogPost });
  } catch (error) {
    return handleApiError(error, `Failed to update blog post ${postId}`);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const { postId } = params;
  try {
    await dbConnect();
    const deletedBlogPost = await BlogPostModel.findOneAndDelete({ postId: postId });
    if (!deletedBlogPost) {
      return NextResponse.json({ success: false, error: "Blog post not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Blog post deleted successfully" });
  } catch (error) {
    return handleApiError(error, `Failed to delete blog post ${postId}`);
  }
}