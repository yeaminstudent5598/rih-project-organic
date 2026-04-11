// modules/banner/banner.interface.ts
import { Document, Model } from 'mongoose';

export interface IBanner extends Document {
  title?: string;
  link?: string;
  imageUrl: string;
  imagePublicId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type IBannerModel = Model<IBanner, Record<string, unknown>>;