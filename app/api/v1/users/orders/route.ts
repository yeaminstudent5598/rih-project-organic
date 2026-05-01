// app/api/v1/users/orders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import dbConnect from '@/app/lib/dbConnect';
import Order from '@/modules/order/order.model'; // আপনার Order model path
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// GET /api/v1/users/orders
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { searchParams } = new URL(req.url);
    const page  = Number(searchParams.get('page'))  || 1;
    const limit = Number(searchParams.get('limit')) || 20;
    const skip  = (page - 1) * limit;

    const orders = await Order.find({ user: (session.user as any).id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('items.product', 'name imageUrl price category')
      .lean();

    const total = await Order.countDocuments({ user: (session.user as any).id });

    return NextResponse.json({ success: true, data: orders, total, page, limit });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Server error' },
      { status: err.statusCode || 500 }
    );
  }
}