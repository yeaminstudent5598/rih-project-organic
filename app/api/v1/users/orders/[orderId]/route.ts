// app/api/v1/users/orders/[orderId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import dbConnect from '@/app/lib/dbConnect';
import Order from '@/modules/order/order.model';
import { isValidObjectId } from 'mongoose';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> | { orderId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    // Next.js লেটেস্ট ভার্সনের জন্য params কে await করা বাধ্যতামূলক
    const resolvedParams = await context.params;
    const orderId = resolvedParams.orderId;

    if (!isValidObjectId(orderId)) {
      return NextResponse.json({ success: false, message: 'Invalid order ID' }, { status: 400 });
    }

    await dbConnect();

    // user field দিয়ে match করা — অন্য user এর order দেখা যাবে না
    const order = await Order.findOne({
      _id: orderId,
      user: (session.user as any).id,
    })
      .populate('items.product', 'name imageUrl price category')
      .lean();

    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found in Database' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: order });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Server error' },
      { status: err.statusCode || 500 }
    );
  }
}