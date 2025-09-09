import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IBlogPost extends Document {
  postId: string; // Your unique string ID
  title: string;
  authorId: string; // Could be Schema.Types.ObjectId ref: 'StaffMember' if staff are in DB
  categoryId: string; // Could be Schema.Types.ObjectId ref: 'Sector' or a generic category collection
  status: "Published" | "Draft";
  date: Date;
  image?: string;
  content: string;
  snippet: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const BlogPostSchema: Schema<IBlogPost> = new Schema({
  postId: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  authorId: { type: String, required: true }, // Or: { type: Schema.Types.ObjectId, ref: 'StaffMember' }
  categoryId: { type: String, required: true }, // Or: { type: Schema.Types.ObjectId, ref: 'Category' }
  status: { type: String, enum: ["Published", "Draft"], required: true },
  date: { type: Date, required: true },
  image: { type: String },
  content: { type: String, required: true },
  snippet: { type: String, required: true },
}, { timestamps: true });

const BlogPostModel = (mongoose.models.BlogPost as Model<IBlogPost>) || mongoose.model<IBlogPost>('BlogPost', BlogPostSchema);
export default BlogPostModel;