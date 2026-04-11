// modules/story/story.interface.ts
import { Document, Model } from 'mongoose';

export interface IStory extends Document {
  name: string;
  href: string;
  imageUrl: string;
  imagePublicId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type IStoryModel = Model<IStory, Record<string, unknown>>;