// modules/banner/banner.validation.ts
import { z } from 'zod';

const createBannerSchema = z.object({
  title: z.string().optional(),
  link: z.string().optional(),
  isActive: z.union([z.boolean(), z.string().transform((val) => val === 'true')]).optional(),
});

const updateBannerSchema = z.object({
  title: z.string().optional(),
  link: z.string().optional(),
  isActive: z.union([z.boolean(), z.string().transform((val) => val === 'true')]).optional(),
});

export const BannerValidation = {
  createBannerSchema,
  updateBannerSchema,
};