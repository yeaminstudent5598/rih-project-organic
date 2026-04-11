// app/components/home/bestsellers/Bestsellers.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/app/components/shared/ProductCard';

// Product Interface (আপনার ব্যাকএন্ড অনুযায়ী)
interface Product {
  _id: string;
  name: string;
  price: number;
  oldPrice?: number;
  imageUrl: string;
  category: string;
  status: string;
  stock: number;
  discount?: string;
  rating?: number;
  reviewsCount?: number;
}

const Bestsellers = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 🟢 API থেকে প্রোডাক্ট ফেচ করা (লিমিট ৮টি প্রোডাক্ট)
  useEffect(() => {
    const fetchBestsellers = async () => {
      try {
        // এখানে আপনার প্রয়োজন অনুযায়ী API এন্ডপয়েন্ট কাস্টমাইজ করতে পারেন (যেমন: sortBy=sold)
        const res = await fetch('/api/products?limit=8');
        const json = await res.json();
        
        if (json.success && json.data) {
          setProducts(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch bestsellers:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBestsellers();
  }, []);

  return (
    <section className="w-full py-16 md:py-24 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        
        {/* 🟢 Section Header - Minimalist & Premium */}
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 uppercase tracking-widest">
            Trending Now
          </h2>
          <div className="w-16 h-0.5 bg-emerald-800 mx-auto mt-4 mb-4"></div>
          <p className="text-sm text-zinc-500 uppercase tracking-widest font-medium max-w-xl mx-auto">
            Our most loved signature collections
          </p>
        </div>

        {/* 🟢 Loading State */}
        {isLoading ? (
          <div className="min-h-[300px] flex flex-col items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-800 mb-4" />
            <p className="text-xs uppercase tracking-widest text-zinc-400 font-medium">Loading Collection...</p>
          </div>
        ) : products.length > 0 ? (
          <>
            {/* 🟢 Product Grid (Mobile: 2 cols, Desktop: 4 cols) */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-14">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* 🟢 View All Button - High Fashion Style */}
            <div className="mt-16 text-center">
              <Link href="/products">
                <Button 
                  variant="outline" 
                  className="border-zinc-300 text-zinc-800 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 rounded-none uppercase tracking-widest text-xs px-10 py-6 transition-all duration-500 shadow-sm"
                >
                  View Full Collection
                </Button>
              </Link>
            </div>
          </>
        ) : (
          /* 🟢 Empty State */
          <div className="text-center py-20">
            <p className="text-zinc-500 italic font-light text-sm">No products available at the moment.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Bestsellers;