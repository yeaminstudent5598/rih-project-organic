// app/api/v1/analytics/route.ts
import { NextRequest } from 'next/server';
import { getAnalyticsController } from '@/modules/analytics/analytics.controller';
import { catchAsync } from '@/app/lib/utils/catchAsync';
import { authGuard, AuthenticatedRequest } from '@/middlewares/auth.middleware';
import dbConnect from '@/app/lib/dbConnect';

export const GET = catchAsync(
  authGuard('admin')(async (req: AuthenticatedRequest) => {
    await dbConnect();
    return getAnalyticsController(req as any);
  })
);