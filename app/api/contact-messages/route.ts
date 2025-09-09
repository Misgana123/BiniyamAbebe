// app/api/contact-messages/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import ContactMessageModel from '@/models/ContactMessage';
import { handleApiError } from '../utils';

export async function POST(request: Request) {
  console.log("--- POST /api/contact-messages request received ---");
  
  try {
    console.log("1. Connecting to database...");
    await dbConnect();
    console.log("   Database connected successfully.");

    console.log("2. Parsing request body...");
    const body = await request.json();
    console.log("   Request Body Parsed:", body);

    // Simple validation:
    if (!body.name || !body.email || !body.subject || !body.message) {
      console.error("   VALIDATION FAILED: Missing required fields.");
      return NextResponse.json({ success: false, error: "All fields are required" }, { status: 400 });
    }
    console.log("   Validation passed.");

    console.log("3. Attempting to create message in DB...");
    const newMessage = await ContactMessageModel.create(body);
    console.log("   Message created successfully:", newMessage);
    
    return NextResponse.json({ success: true, data: newMessage }, { status: 201 });

  } catch (error) {
    // THIS IS THE MOST IMPORTANT DEBUG LOG
    console.error("---!!! API ERROR !!!---", error);
    
    return handleApiError(error, "Failed to submit message");
  }
}

// Delete a message
export async function DELETE(request: Request, { params }: { params: { messageId: string } }) {
    try {
        await dbConnect();
        const deletedMessage = await ContactMessageModel.findByIdAndDelete(params.messageId);
        if (!deletedMessage) {
            return NextResponse.json({ success: false, error: "Message not found" }, { status: 404 });
        }
        return NextResponse.json({ success: true, message: "Message deleted" });
    } catch (error) {
        return handleApiError(error, `Failed to delete message ${params.messageId}`);
    }
}

export async function GET() {
    console.log("--- GET /api/contact-messages request received ---");
    try {
      // TODO: Add authentication check here
      await dbConnect();
      const messages = await ContactMessageModel.find({}).sort({ createdAt: -1 });
      
      // THIS LOG WILL PROVE IF THE DATA IS IN THE DATABASE
      console.log(`Found ${messages.length} messages in the database.`);
      
      return NextResponse.json({ success: true, data: messages });
    } catch (error) {
      console.error("---!!! GET API ERROR !!!---", error);
      return handleApiError(error, "Failed to fetch messages");
    }
  }