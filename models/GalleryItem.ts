// models/GalleryItem.ts
import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IGalleryItem extends Document {
  galleryItemId: string; // Your custom unique ID
  type: "image" | "video";
  title: string;
  thumbnail: string;
  fullSize?: string;  // For images
  videoUrl?: string;  // For videos
  createdAt?: Date;
  updatedAt?: Date;
}

const GalleryItemSchema: Schema<IGalleryItem> = new Schema(
  {
    galleryItemId: { type: String, required: true, unique: true, index: true },
    type: { type: String, enum: ["image", "video"], required: true },
    title: { type: String, required: true },
    thumbnail: { type: String, required: true },
    fullSize: { type: String, required: false },
    videoUrl: { type: String, required: false },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

const GalleryItemModel = (mongoose.models.GalleryItem as Model<IGalleryItem>) || mongoose.model<IGalleryItem>('GalleryItem', GalleryItemSchema);

export default GalleryItemModel;