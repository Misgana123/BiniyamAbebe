// models/JobApplication.ts
import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IJobApplication extends Document {
  jobId: string;       // The ID of the job being applied for
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address?: string;
  educationLevel: string;
  yearsOfExperience: string;
  resumeUrl: string;     // In a real app, this would be a URL to a file in cloud storage
  coverLetterUrl?: string; // Same as above
  additionalInfo?: string;
  status: 'New' | 'Reviewing' | 'Interviewing' | 'Hired' | 'Rejected';
  createdAt?: Date;
  updatedAt?: Date;
}

const JobApplicationSchema: Schema<IJobApplication> = new Schema({
  jobId: { type: String, required: true, index: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String },
  educationLevel: { type: String, required: true },
  yearsOfExperience: { type: String, required: true },
  resumeUrl: { type: String, required: true },
  coverLetterUrl: { type: String },
  additionalInfo: { type: String },
  status: {
    type: String,
    enum: ['New', 'Reviewing', 'Interviewing', 'Hired', 'Rejected'],
    default: 'New',
  },
}, { timestamps: true });

const JobApplicationModel = (mongoose.models.JobApplication as Model<IJobApplication>) || mongoose.model<IJobApplication>('JobApplication', JobApplicationSchema);
export default JobApplicationModel;