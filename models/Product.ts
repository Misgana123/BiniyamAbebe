// models/Product.ts
import mongoose, { Document, Schema, Model } from 'mongoose';

// Re-using your interface from constants.tsx (or defining a new one for DB)
export interface IProduct extends Document {
  // id is usually handled by MongoDB's _id, but you can add your own product slug/id
  productId: string; // Your custom ID if needed, e.g., "coffee-beans"
  name: string;
  companyId: string;
  primaryCategory: string;
  relatedSectorId: string;
  description: string;
  image: string;
  details: string;
  // Add timestamps or other fields as needed
  createdAt?: Date;
  updatedAt?: Date;
}

const ProductSchema: Schema<IProduct> = new Schema(
  {
    productId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    companyId: { type: String, required: true, index: true },
    primaryCategory: { type: String, required: true },
    relatedSectorId: { type: String, required: true, index: true }, // Index for faster queries
    description: { type: String, required: true },
    image: { type: String, required: false }, // Optional if some products might not have images initially
    details: { type: String, required: true },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields automatically
  }
);

// Prevent model recompilation in Next.js dev mode
const ProductModel = (mongoose.models.Product as Model<IProduct>) || mongoose.model<IProduct>('Product', ProductSchema);

export default ProductModel;