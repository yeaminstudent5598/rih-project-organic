import { Document, Model } from 'mongoose';

export interface IUser extends Document {
  _id: string;
  name: string;
  email?: string; // Optional if registered via phone
  phone?: string; // Optional if registered via email
  password: string;
  role: 'user' | 'admin';
  createdAt?: Date;
  updatedAt?: Date;

  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IUserModel extends Model<IUser> {
  isUserExists(email: string): Promise<IUser | null>;
}