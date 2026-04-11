// app/api/v1/stories/route.ts
import { NextRequest } from 'next/server';
import { getAllStoriesController, createStoryController } from '@/modules/story/story.controller';
import { catchAsync } from '@/app/lib/utils/catchAsync';
import { authGuard, AuthenticatedRequest } from '@/middlewares/auth.middleware';
import dbConnect from '@/app/lib/dbConnect';

export const GET = catchAsync(async (req: NextRequest) => {
  await dbConnect();
  return getAllStoriesController(req);
});

export const POST = catchAsync(
  authGuard('admin')(async (req: AuthenticatedRequest) => {
    await dbConnect();
    return createStoryController(req);
  })
);