import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ISector extends Document {
  sectorId: string; // Your unique string ID like "import"
  name: string;
  description: string;
  iconName: string; // String name for ICON_MAP
  color: string; // Tailwind class for gradient
  stats: Array<{ label: string; value: string | number }>;
  createdAt?: Date;
  updatedAt?: Date;
}

const SectorSchema: Schema<ISector> = new Schema({
  sectorId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  iconName: { type: String, required: true },
  color: { type: String, required: true },
  stats: [{
    label: String,
    value: Schema.Types.Mixed,
  }],
}, { timestamps: true });

const SectorModel = (mongoose.models.Sector as Model<ISector>) || mongoose.model<ISector>('Sector', SectorSchema);
export default SectorModel;