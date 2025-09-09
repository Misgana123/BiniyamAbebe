// models/VisitorLog.ts
import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IVisitorLog extends Document {
  timestamp: Date;
  pathname: string; // e.g., '/', '/companies/biniyam-abebe'
  // In a real app, you might add ipHash, userAgent, etc.
}

const VisitorLogSchema: Schema<IVisitorLog> = new Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  pathname: { type: String, required: true },
});

const VisitorLogModel = (mongoose.models.VisitorLog as Model<IVisitorLog>) || mongoose.model<IVisitorLog>('VisitorLog', VisitorLogSchema);
export default VisitorLogModel;