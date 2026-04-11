// modules/banner/banner.controller.ts
import { NextRequest } from 'next/server';
import { BannerService } from './banner.service';
import { BannerValidation } from './banner.validation';
import AppError from '@/app/lib/utils/AppError';
import { uploadToCloudinary, deleteFromCloudinary } from '@/app/lib/cloudinary';
import sendResponse from '@/app/lib/sendResponse';
import { AuthenticatedRequest } from '@/middlewares/auth.middleware';

// POST: Create Banner
export const createBannerController = async (req: AuthenticatedRequest) => {
  const formData = await req.formData();
  const imageFile = formData.get('image') as File | null;
  
  if (!imageFile || imageFile.size === 0) {
    throw new AppError(400, 'Banner image is required');
  }

  const payload: any = {};
  for (const [key, value] of formData.entries()) {
    if (key !== 'image') payload[key] = value;
  }

  const validationResult = BannerValidation.createBannerSchema.safeParse(payload);
  if (!validationResult.success) throw validationResult.error;

  const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
  const cloudinaryResult = await uploadToCloudinary(imageBuffer);

  const finalData = {
    ...validationResult.data,
    imageUrl: cloudinaryResult.secure_url,
    imagePublicId: cloudinaryResult.public_id,
  };

  const newBanner = await BannerService.createBannerInDB(finalData);
  return sendResponse(201, 'Banner created successfully', newBanner);
};

// GET: All Banners
export const getAllBannersController = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const isActive = searchParams.get('isActive') || undefined;

  const banners = await BannerService.getAllBannersFromDB({ isActive });
  return sendResponse(200, 'Banners retrieved successfully', banners);
};

// GET: Single Banner
export const getSingleBannerController = async (req: NextRequest, { params }: { params: { id: string } }) => {
  const banner = await BannerService.getSingleBannerFromDB(params.id);
  if (!banner) throw new AppError(404, 'Banner not found');
  return sendResponse(200, 'Banner retrieved successfully', banner);
};

// PUT/PATCH: Update Banner
export const updateBannerController = async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  const { id } = params;
  const formData = await req.formData();
  const imageFile = formData.get('image') as File | null;
  
  const payload: any = {};
  for (const [key, value] of formData.entries()) {
    if (key !== 'image') payload[key] = value;
  }

  const validationResult = BannerValidation.updateBannerSchema.safeParse(payload);
  if (!validationResult.success) throw validationResult.error;

  let updateData: any = { ...validationResult.data };

  // যদি নতুন ছবি আপলোড করে
  if (imageFile && imageFile.size > 0) {
    const existingBanner = await BannerService.getSingleBannerFromDB(id);
    if (!existingBanner) throw new AppError(404, "Banner not found");

    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    const cloudinaryResult = await uploadToCloudinary(imageBuffer);

    updateData.imageUrl = cloudinaryResult.secure_url;
    updateData.imagePublicId = cloudinaryResult.public_id;

    // পুরনো ছবি ক্লাউডিনারি থেকে ডিলিট
    if (existingBanner.imagePublicId) {
      await deleteFromCloudinary(existingBanner.imagePublicId);
    }
  }

  const updatedBanner = await BannerService.updateBannerInDB(id, updateData);
  return sendResponse(200, 'Banner updated successfully', updatedBanner);
};

// DELETE: Banner
export const deleteBannerController = async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  await BannerService.deleteBannerFromDB(params.id);
  return sendResponse(200, 'Banner deleted successfully', null);
};