// app/api/banners/route.ts
import { NextRequest } from 'next/server';
import { getAllBannersController, createBannerController } from '@/modules/banner/banner.controller';
import { catchAsync } from '@/app/lib/utils/catchAsync';
import { authGuard, AuthenticatedRequest } from '@/middlewares/auth.middleware';
import dbConnect from '@/app/lib/dbConnect';

export const GET = catchAsync(async (req: NextRequest) => {
  await dbConnect();
  return getAllBannersController(req);
});

export const POST = catchAsync(
  authGuard('admin')(async (req: AuthenticatedRequest) => {
    await dbConnect();
    return createBannerController(req);
  })
);