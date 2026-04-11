// modules/banner/banner.service.ts
import { isValidObjectId } from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import Banner from './banner.model';
import { IBanner } from './banner.interface';
import AppError from '@/app/lib/utils/AppError';

// Create Banner
const createBannerInDB = async (data: Partial<IBanner>): Promise<IBanner> => {
  const newBanner = await Banner.create(data);
  return newBanner.toJSON() as unknown as IBanner;
};

// Get All Banners (Active only for frontend, all for admin based on query)
const getAllBannersFromDB = async (query: { isActive?: string }) => {
  const filter: any = {};
  if (query.isActive === 'true') filter.isActive = true;
  if (query.isActive === 'false') filter.isActive = false;

  const banners = await Banner.find(filter).sort({ createdAt: -1 }).lean();
  return banners as unknown as IBanner[];
};

// Get Single Banner
const getSingleBannerFromDB = async (id: string) => {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid Banner ID");
  const banner = await Banner.findById(id).lean();
  return banner as unknown as IBanner;
};

// Update Banner
const updateBannerInDB = async (id: string, updateData: Partial<IBanner>) => {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid Banner ID");
  const updatedBanner = await Banner.findByIdAndUpdate(id, { $set: updateData }, { new: true }).lean();
  if (!updatedBanner) throw new AppError(404, "Banner not found");
  return updatedBanner as unknown as IBanner;
};

// Delete Banner
const deleteBannerFromDB = async (id: string) => {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid Banner ID");

  const bannerToDelete = await Banner.findById(id);
  if (!bannerToDelete) throw new AppError(404, "Banner not found");

  const publicId = bannerToDelete.imagePublicId;
  await bannerToDelete.deleteOne();

  // ক্লাউডিনারি থেকে ছবি ডিলিট করা
  if (publicId) {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      console.error("Cloudinary delete error:", err);
    }
  }
  return bannerToDelete.toJSON();
};

export const BannerService = {
  createBannerInDB,
  getAllBannersFromDB,
  getSingleBannerFromDB,
  updateBannerInDB,
  deleteBannerFromDB,
};