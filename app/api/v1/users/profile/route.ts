// app/api/v1/users/profile/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import User from '@/modules/user/user.model';
import sendResponse from '@/app/lib/sendResponse';
import AppError from '@/app/lib/utils/AppError';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/app/lib/dbConnect';

// GET /api/v1/users/profile
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById((session.user as any).id)
      .select('-password -__v')
      .lean();

    if (!user) throw new AppError(404, 'User not found');

    return NextResponse.json({ success: true, data: user });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Server error' },
      { status: err.statusCode || 500 }
    );
  }
}

// PUT /api/v1/users/profile
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();

    // শুধু এই ফিল্ডগুলো আপডেট করতে দেওয়া হবে
    const allowedFields: Record<string, boolean> = { name: true, phone: true, address: true };
    const updateData: Record<string, string> = {};
    for (const key of Object.keys(body)) {
      if (allowedFields[key] && typeof body[key] === 'string') {
        updateData[key] = body[key].trim();
      }
    }

    if (Object.keys(updateData).length === 0) {
      throw new AppError(400, 'No valid fields to update');
    }

    const updatedUser = await User.findByIdAndUpdate(
      (session.user as any).id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .select('-password -__v')
      .lean();

    if (!updatedUser) throw new AppError(404, 'User not found');

    return NextResponse.json({ success: true, message: 'Profile updated', data: updatedUser });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Server error' },
      { status: err.statusCode || 500 }
    );
  }
}