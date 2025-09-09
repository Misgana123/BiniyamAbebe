import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IJob extends Document {
  jobId: string; // Your unique string ID
  title: string;
  companyId: string; // Link to Company.companyId or Schema.Types.ObjectId ref: 'Company'
  location: string;
  type: "Full-time" | "Part-time" | "Contract";
  postDate: Date;
  deadline: Date;
  description: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const JobSchema: Schema<IJob> = new Schema({
  jobId: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  companyId: { type: String, required: true, index: true }, // Or: { type: Schema.Types.ObjectId, ref: 'Company', required: true }
  location: { type: String, required: true },
  type: { type: String, enum: ["Full-time", "Part-time", "Contract"], required: true },
  postDate: { type: Date, required: true },
  deadline: { type: Date, required: true },
  description: { type: String, required: true },
}, { timestamps: true });

const JobModel = (mongoose.models.Job as Model<IJob>) || mongoose.model<IJob>('Job', JobSchema);
export default JobModel;