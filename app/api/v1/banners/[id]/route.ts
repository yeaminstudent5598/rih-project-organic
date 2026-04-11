// app/api/banners/[id]/route.ts
import { NextRequest } from 'next/server';
import { getSingleBannerController, updateBannerController, deleteBannerController } from '@/modules/banner/banner.controller';
import { catchAsync } from '@/app/lib/utils/catchAsync';
import { authGuard, AuthenticatedRequest } from '@/middlewares/auth.middleware';
import dbConnect from '@/app/lib/dbConnect';

type Props = { params: Promise<{ id: string }> };

export const GET = catchAsync(async (req: NextRequest, props: Props) => {
  await dbConnect();
  const params = await props.params;
  return getSingleBannerController(req, { params });
});

export const PUT = catchAsync(
  authGuard('admin')(async (req: AuthenticatedRequest, props: Props) => {
    await dbConnect();
    const params = await props.params;
    return updateBannerController(req, { params });
  })
);

export const DELETE = catchAsync(
  authGuard('admin')(async (req: AuthenticatedRequest, props: Props) => {
    await dbConnect();
    const params = await props.params;
    return deleteBannerController(req, { params });
  })
);