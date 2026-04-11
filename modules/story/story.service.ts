// modules/story/story.service.ts
import { isValidObjectId } from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import Story from './story.model';
import { IStory } from './story.interface';
import AppError from '@/app/lib/utils/AppError';

const createStoryInDB = async (data: Partial<IStory>): Promise<IStory> => {
  const newStory = await Story.create(data);
  return newStory.toJSON() as unknown as IStory;
};

const getAllStoriesFromDB = async (query: { isActive?: string }) => {
  const filter: any = {};
  if (query.isActive === 'true') filter.isActive = true;
  if (query.isActive === 'false') filter.isActive = false;

  const stories = await Story.find(filter).sort({ createdAt: -1 }).lean();
  return stories as unknown as IStory[];
};

const getSingleStoryFromDB = async (id: string) => {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid Story ID");
  const story = await Story.findById(id).lean();
  return story as unknown as IStory;
};

const updateStoryInDB = async (id: string, updateData: Partial<IStory>) => {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid Story ID");
  const updatedStory = await Story.findByIdAndUpdate(id, { $set: updateData }, { new: true }).lean();
  if (!updatedStory) throw new AppError(404, "Story not found");
  return updatedStory as unknown as IStory;
};

const deleteStoryFromDB = async (id: string) => {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid Story ID");

  const storyToDelete = await Story.findById(id);
  if (!storyToDelete) throw new AppError(404, "Story not found");

  const publicId = storyToDelete.imagePublicId;
  await storyToDelete.deleteOne();

  if (publicId) {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      console.error("Cloudinary delete error:", err);
    }
  }
  return storyToDelete.toJSON();
};

export const StoryService = {
  createStoryInDB,
  getAllStoriesFromDB,
  getSingleStoryFromDB,
  updateStoryInDB,
  deleteStoryFromDB,
};