import mongoose, { Document, Schema, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
// You'll likely add password hashing (e.g., bcrypt) here in a real app
// import bcrypt from 'bcryptjs';

export interface IAdminUser extends Document {
  username: string; // Or email
  // password field should not be directly exposed in GET requests
  password?: string; // Store hashed password
  role: "Admin" | "Editor" | "Viewer";
  status: "Active" | "Inactive";
  lastLogin?: Date;
  avatar?: string;
  createdAt?: Date;
  updatedAt?: Date;
  // Method for password comparison (example)
  // comparePassword(candidatePassword: string): Promise<boolean>;
}

const AdminUserSchema: Schema<IAdminUser> = new Schema({
  username: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true /*, select: false // to not return by default */ },
  role: { type: String, enum: ["Admin", "Editor", "Viewer"], required: true, default: "Viewer" },
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  lastLogin: { type: Date },
  avatar: { type: String },
}, { timestamps: true });

// Example pre-save hook for password hashing (uncomment and install bcryptjs if using)
// AdminUserSchema.pre<IAdminUser>('save', async function (next) {
//   if (!this.isModified('password') || !this.password) {
//     return next();
//   }
//   try {
//     const salt = await bcrypt.genSalt(10);
//     this.password = await bcrypt.hash(this.password, salt);
//     next();
//   } catch (err: any) {
//     next(err);
//   }
// });

// Example method for password comparison
// AdminUserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
//   if (!this.password) return false;
//   return bcrypt.compare(candidatePassword, this.password);
// };
// --- PASSWORD HASHING MIDDLEWARE ---
// This function runs before a document is saved (`.pre('save', ...)`).
AdminUserSchema.pre<IAdminUser>('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (err: any) {
    return next(err);
  }
});

// --- PASSWORD COMPARISON METHOD ---
// This adds a custom method to our user documents.
AdminUserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

const AdminUserModel = (mongoose.models.AdminUser as Model<IAdminUser>) || mongoose.model<IAdminUser>('AdminUser', AdminUserSchema);
export default AdminUserModel;