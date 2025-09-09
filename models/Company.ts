import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ICompany extends Document {
  companyId: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  sectorIds: string[]; // This is the correct field name and type
  founded: number;
  headquarters: string;
  employees: string;
  leadership: { name: string; title: string; bio: string };
  achievements: Array<{ year: string | number; title: string; description: string }>;
  clients: Array<{ name: string; logo: string }>;
  stats: Array<{ label: string; value: string | number }>;
  logoIdentifier?: string;
  buttonThemeColor: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CompanySchema: Schema<ICompany> = new Schema({
  companyId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true, index: true },
  shortDescription: { type: String, required: true },
  fullDescription: { type: String, required: true },
  // Ensure this field matches exactly
  sectorIds: [{ type: String, index: true }], 
  founded: { type: Number },
  headquarters: { type: String },
  employees: { type: String },
  leadership: { name: String, title: String, bio: String },
  // These arrays are also correctly defined
  achievements: [{ year: Schema.Types.Mixed, title: String, description: String }],
  clients: [{ name: String, logo: String }],
  stats: [{ label: String, value: Schema.Types.Mixed }],
  logoIdentifier: { type: String },
  buttonThemeColor: { type: String },
}, { timestamps: true });

const CompanyModel = (mongoose.models.Company as Model<ICompany>) || mongoose.model<ICompany>('Company', CompanySchema);
export default CompanyModel;