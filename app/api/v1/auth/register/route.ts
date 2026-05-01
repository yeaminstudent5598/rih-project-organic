// app/api/v1/auth/register/route.ts
import { NextRequest } from 'next/server';
import { registerUserController } from '@/modules/user/user.controller';
import dbConnect from '@/app/lib/dbConnect';
import { catchAsync } from '@/app/lib/utils/catchAsync';

export const POST = catchAsync(async (req: NextRequest) => {
    await dbConnect();
    
    return await registerUserController(req);
});