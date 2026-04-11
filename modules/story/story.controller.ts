// modules/story/story.controller.ts
import { NextRequest } from 'next/server';
import { StoryService } from './story.service';
import { StoryValidation } from './story.validation';
import AppError from '@/app/lib/utils/AppError';
import { uploadToCloudinary, deleteFromCloudinary } from '@/app/lib/cloudinary';
import sendResponse from '@/app/lib/sendResponse';
import { AuthenticatedRequest } from '@/middlewares/auth.middleware';

export const createStoryController = async (req: AuthenticatedRequest) => {
  const formData = await req.formData();
  const imageFile = formData.get('image') as File | null;
  
  if (!imageFile || imageFile.size === 0) {
    throw new AppError(400, 'Story image is required');
  }

  const payload: any = {};
  for (const [key, value] of formData.entries()) {
    if (key !== 'image') payload[key] = value;
  }

  const validationResult = StoryValidation.createStorySchema.safeParse(payload);
  if (!validationResult.success) throw validationResult.error;

  const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
  const cloudinaryResult = await uploadToCloudinary(imageBuffer);

  const finalData = {
    ...validationResult.data,
    imageUrl: cloudinaryResult.secure_url,
    imagePublicId: cloudinaryResult.public_id,
  };

  const newStory = await StoryService.createStoryInDB(finalData);
  return sendResponse(201, 'Story created successfully', newStory);
};

export const getAllStoriesController = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const isActive = searchParams.get('isActive') || undefined;

  const stories = await StoryService.getAllStoriesFromDB({ isActive });
  return sendResponse(200, 'Stories retrieved successfully', stories);
};

export const getSingleStoryController = async (req: NextRequest, { params }: { params: { id: string } }) => {
  const story = await StoryService.getSingleStoryFromDB(params.id);
  if (!story) throw new AppError(404, 'Story not found');
  return sendResponse(200, 'Story retrieved successfully', story);
};

export const updateStoryController = async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  const { id } = params;
  const formData = await req.formData();
  const imageFile = formData.get('image') as File | null;
  
  const payload: any = {};
  for (const [key, value] of formData.entries()) {
    if (key !== 'image') payload[key] = value;
  }

  const validationResult = StoryValidation.updateStorySchema.safeParse(payload);
  if (!validationResult.success) throw validationResult.error;

  let updateData: any = { ...validationResult.data };

  if (imageFile && imageFile.size > 0) {
    const existingStory = await StoryService.getSingleStoryFromDB(id);
    if (!existingStory) throw new AppError(404, "Story not found");

    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    const cloudinaryResult = await uploadToCloudinary(imageBuffer);

    updateData.imageUrl = cloudinaryResult.secure_url;
    updateData.imagePublicId = cloudinaryResult.public_id;

    if (existingStory.imagePublicId) {
      await deleteFromCloudinary(existingStory.imagePublicId);
    }
  }

  const updatedStory = await StoryService.updateStoryInDB(id, updateData);
  return sendResponse(200, 'Story updated successfully', updatedStory);
};

export const deleteStoryController = async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  await StoryService.deleteStoryFromDB(params.id);
  return sendResponse(200, 'Story deleted successfully', null);
};