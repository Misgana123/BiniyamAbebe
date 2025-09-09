// models/HeroSlide.ts
import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IHeroSlide extends Document {
  slideId: string; // Your unique string ID, e.g., "global-import"
  title: string;
  description: string;
  image: string; // URL to the background image
  cta: string; // Call-to-action button text, e.g., "Explore Services"
  link: string; // The URL the button links to, e.g., "/sectors/import"
  order: number; // For sorting the slides
  createdAt?: Date;
  updatedAt?: Date;
}

const HeroSlideSchema: Schema<IHeroSlide> = new Schema(
  {
    slideId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    cta: { type: String, required: true },
    link: { type: String, required: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

const HeroSlideModel = (mongoose.models.HeroSlide as Model<IHeroSlide>) || mongoose.model<IHeroSlide>('HeroSlide', HeroSlideSchema);
export default HeroSlideModel;