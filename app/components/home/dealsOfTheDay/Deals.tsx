// app/components/home/dealsOfTheDay/Deals.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ProductCard } from '../../shared/ProductCard';
import Link from 'next/link';
import useSWR from 'swr';
import { fetcher } from '@/app/lib/fetcher';
import { Loader2 } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 } // এনিমেশন আরেকটু স্মুথ করার জন্য 0.1 দেওয়া হলো
  }
};

const Deals = () => {
  // 🟢 Fetching Active Products
  const { data: apiResponse, isLoading } = useSWR('/api/products?limit=10&status=Active', fetcher);
  const products = apiResponse?.data || [];

  return (
    <section className="w-full py-16 md:py-24 bg-zinc-50 border-t border-zinc-100">
      {/* 🟢 Main Container for Perfect Alignment */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        
        {/* 🟢 Premium Header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 uppercase tracking-widest">
            Featured Collection
          </h2>
          <div className="w-16 h-0.5 bg-emerald-800 mx-auto mt-4 mb-4"></div>
          <p className="text-sm text-zinc-500 uppercase tracking-widest font-medium max-w-xl mx-auto">
            Discover our handpicked exclusive arrivals
          </p>
        </div>

        {/* 🟢 Content Area */}
        {isLoading ? (
          <div className="min-h-[300px] flex flex-col items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-800 mb-4" />
            <p className="text-xs uppercase tracking-widest text-zinc-400 font-medium">Loading Collection...</p>
          </div>
        ) : products.length > 0 ? (
          <>
            <motion.div
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-14"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              layout
            >
              {products.map((product: any) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </motion.div>

            {/* 🟢 Premium Outline Button */}
            <div className="mt-16 text-center">
              <Link href="/products">
                <Button 
                  variant="outline" 
                  className="border-zinc-300 text-zinc-800 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 rounded-none uppercase tracking-widest text-xs px-10 py-6 transition-all duration-500 shadow-sm"
                >
                  View All Products
                </Button>
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <p className="text-zinc-500 italic font-light text-sm">No featured products available at the moment.</p>
          </div>
        )}

      </div>
    </section>
  );
};

export default Deals;