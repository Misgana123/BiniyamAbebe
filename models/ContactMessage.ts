// models/ContactMessage.ts
import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IContactMessage extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'Unread' | 'Read' | 'Archived';
  createdAt?: Date;
  updatedAt?: Date;
}

const ContactMessageSchema: Schema<IContactMessage> = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['Unread', 'Read', 'Archived'],
      default: 'Unread',
    },
  },
  {
    timestamps: true,
  }
);

const ContactMessageModel = (mongoose.models.ContactMessage as Model<IContactMessage>) || mongoose.model<IContactMessage>('ContactMessage', ContactMessageSchema);

export default ContactMessageModel;