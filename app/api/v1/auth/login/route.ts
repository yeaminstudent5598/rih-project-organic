// app/api/v1/auth/login/route.ts
import { NextRequest } from 'next/server';
import { loginUserController } from '@/modules/user/user.controller';
import dbConnect from '@/app/lib/dbConnect';
import { catchAsync } from '@/app/lib/utils/catchAsync';

export const POST = catchAsync(async (req: NextRequest) => {
    await dbConnect();
    
    return await loginUserController(req);
});