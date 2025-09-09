// app/api/contact-messages/[messageId]/route.ts

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import ContactMessageModel from '@/models/ContactMessage';
import { handleApiError } from '../../utils'; // Adjust path if needed

// This function handles updating a single message (e.g., marking it as "Read")
export async function PUT(request: Request, { params }: { params: { messageId: string } }) {
  try {
    await dbConnect();
    const { messageId } = params;
    const body = await request.json();

    // Validate that a status is provided in the body
    if (!body.status) {
      return NextResponse.json({ success: false, error: "Status is required for update." }, { status: 400 });
    }

    const updatedMessage = await ContactMessageModel.findByIdAndUpdate(
      messageId,
      { status: body.status }, // Update only the status field
      { new: true, runValidators: true }
    );

    if (!updatedMessage) {
      return NextResponse.json({ success: false, error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedMessage });
  } catch (error) {
    return handleApiError(error, `Failed to update message ${params.messageId}`);
  }
}


// This function handles deleting a single message
export async function DELETE(request: Request, { params }: { params: { messageId: string } }) {
    try {
        await dbConnect();
        const { messageId } = params;

        const deletedMessage = await ContactMessageModel.findByIdAndDelete(messageId);

        if (!deletedMessage) {
            return NextResponse.json({ success: false, error: "Message not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: "Message deleted successfully" });
    } catch (error) {
        return handleApiError(error, `Failed to delete message ${params.messageId}`);
    }
}