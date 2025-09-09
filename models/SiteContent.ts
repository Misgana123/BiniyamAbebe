// models/SiteContent.ts
import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ISiteContent extends Document {
  key: string; // A unique identifier, e.g., "about_us_vision"
  title?: string; // A user-friendly title for the admin panel
  content: any; // Flexible content: can be a string, object, or array
  createdAt?: Date;
  updatedAt?: Date;
}

const SiteContentSchema: Schema<ISiteContent> = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: false },
    // Using Schema.Types.Mixed allows for maximum flexibility.
    // We can store a simple string for the mission, or an array of objects for achievements.
    content: { type: Schema.Types.Mixed, required: true },
  },
  {
    timestamps: true,
  }
);

const SiteContentModel = (mongoose.models.SiteContent as Model<ISiteContent>) || mongoose.model<ISiteContent>('SiteContent', SiteContentSchema);

export default SiteContentModel;