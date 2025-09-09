import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IStaffMember extends Document {
  staffId: string; // Your unique string ID
  name: string;
  position: string;
  category: "Executive Leadership" | "Management" | "Departments";
  department: string | null;
  email: string;
  phone: string;
  image?: string;
  bio: string;
  linkedin?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const StaffMemberSchema: Schema<IStaffMember> = new Schema({
  staffId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  position: { type: String, required: true },
  category: { type: String, enum: ["Executive Leadership", "Management", "Departments"], required: true },
  department: { type: String, default: null },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  image: { type: String },
  bio: { type: String },
  linkedin: { type: String },
}, { timestamps: true });

const StaffMemberModel = (mongoose.models.StaffMember as Model<IStaffMember>) || mongoose.model<IStaffMember>('StaffMember', StaffMemberSchema);
export default StaffMemberModel;