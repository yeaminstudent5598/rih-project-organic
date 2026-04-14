// app/api/products/search/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/app/lib/dbConnect'; // আপনার DB connect utility
import Product from '@/modules/product/product.model';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim();
    const limit = Math.min(Number(searchParams.get('limit')) || 6, 20);

    if (!q || q.length < 1) {
      return NextResponse.json({ success: true, data: [] });
    }

    let products;

    // ✅ MongoDB Text Search (indexed, fast)
    if (q.length >= 2) {
      products = await Product.find(
        {
          $text: { $search: q },
          status: 'Active',
        },
        {
          score: { $meta: 'textScore' },
          name: 1,
          price: 1,
          oldPrice: 1,
          imageUrl: 1,
          category: 1,
          discount: 1,
          _id: 1,
        }
      )
        .sort({ score: { $meta: 'textScore' } })
        .limit(limit)
        .lean();
    }

    // ✅ Fallback: Regex search (single char বা text index miss)
    if (!products || products.length === 0) {
      products = await Product.find(
        {
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { category: { $regex: q, $options: 'i' } },
          ],
          status: 'Active',
        },
        { name: 1, price: 1, oldPrice: 1, imageUrl: 1, category: 1, discount: 1, _id: 1 }
      )
        .limit(limit)
        .lean();
    }

    return NextResponse.json({ success: true, data: products });
  } catch (error: any) {
    console.error('[SEARCH API ERROR]', error);
    return NextResponse.json(
      { success: false, message: 'Search failed', error: error.message },
      { status: 500 }
    );
  }
}