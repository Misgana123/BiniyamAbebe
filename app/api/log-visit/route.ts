// app/api/log-visit/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import VisitorLogModel from '@/models/VisitorLog';

export async function POST(request: Request) {
  try {
    // No need to connect on every request if dbConnect handles caching
    await dbConnect();
    const { pathname } = await request.json();

    if (pathname) {
      await VisitorLogModel.create({ pathname });
    }
    
    // Return a success response immediately.
    return NextResponse.json({ success: true }, { status: 202 });
  } catch (error) {
    console.error("Failed to log visit:", error);
    // Even if logging fails, we don't want to break the user's experience.
    return NextResponse.json({ success: false }, { status: 500 });
  }
}