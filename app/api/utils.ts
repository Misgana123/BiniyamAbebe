// app/api/utils.ts (or similar shared location)
import { NextResponse } from 'next/server';

export const handleApiError = (error: unknown, defaultMessage: string = "Server Error", defaultStatus: number = 500) => {
  console.error("API Error:", error);
  let message = defaultMessage;
  let status = defaultStatus;

  if (error instanceof Error) {
    message = error.message;
    // Check for Mongoose validation errors or specific codes
    if ((error as any).name === 'ValidationError') {
      status = 400; // Bad Request
      message = "Validation Error: " + Object.values((error as any).errors).map((e: any) => e.message).join(', ');
    } else if ((error as any).code === 11000) { // Mongoose duplicate key error
      status = 409; // Conflict
      message = "Duplicate key error: A record with this unique identifier already exists.";
    }
  }
  return NextResponse.json({ success: false, error: message }, { status });
};