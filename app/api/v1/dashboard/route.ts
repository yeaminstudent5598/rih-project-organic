// app/api/v1/dashboard/route.ts
import { NextRequest } from 'next/server';
import { getDashboardDataController } from '@/modules/dashboard/dashboard.controller';
import { catchAsync } from '@/app/lib/utils/catchAsync';
import { authGuard, AuthenticatedRequest } from '@/middlewares/auth.middleware';
import dbConnect from '@/app/lib/dbConnect';

export const GET = catchAsync(
  authGuard('admin')(async (req: AuthenticatedRequest) => {
    await dbConnect();
    return getDashboardDataController(req as any);
  })
);