// modules/story/story.validation.ts
import { z } from 'zod';

const createStorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  href: z.string().min(1, 'Link is required'),
  isActive: z.union([z.boolean(), z.string().transform((val) => val === 'true')]).optional(),
});

const updateStorySchema = z.object({
  name: z.string().optional(),
  href: z.string().optional(),
  isActive: z.union([z.boolean(), z.string().transform((val) => val === 'true')]).optional(),
});

export const StoryValidation = {
  createStorySchema,
  updateStorySchema,
};