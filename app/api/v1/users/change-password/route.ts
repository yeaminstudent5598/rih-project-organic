// app/api/v1/users/change-password/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import dbConnect from '@/app/lib/dbConnect';
import User from '@/modules/user/user.model';
import bcrypt from 'bcryptjs';
import AppError from '@/app/lib/utils/AppError';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// PUT /api/v1/users/change-password
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { currentPassword, newPassword } = await req.json();

    // Validation
    if (!currentPassword || !newPassword) {
      throw new AppError(400, 'Both current and new password are required');
    }
    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      throw new AppError(400, 'New password must be at least 6 characters');
    }
    if (currentPassword === newPassword) {
      throw new AppError(400, 'New password must be different from current password');
    }

    // Password field সহ user fetch (normally select: false থাকে)
    const user = await User.findById((session.user as any).id).select('+password');
    if (!user) throw new AppError(404, 'User not found');

    // Current password verify
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) throw new AppError(400, 'Current password is incorrect');

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedPassword;
    await user.save();

    return NextResponse.json({ success: true, message: 'Password changed successfully' });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Server error' },
      { status: err.statusCode || 500 }
    );
  }
}