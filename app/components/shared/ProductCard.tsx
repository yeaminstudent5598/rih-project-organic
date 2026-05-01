// app/components/shared/ProductCard.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image'; 
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Eye, Star } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { mutate } from 'swr'; 

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  hover: { y: -5, transition: { duration: 0.2 } }
};

export const ProductCard = ({ product }: { product: any }) => {
  const { data: session } = useSession();

  // MongoDB এর _id অথবা ডেমো ডাটার id
  const productId = product._id || product.id;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault(); // Link এ ক্লিক হওয়া আটকাবে
    e.stopPropagation();

    try {
      // ১. যদি ইউজার লগইন করা থাকে, তবে ডাটাবেসে কার্ট সেভ হবে
      if (session?.user) {
        const res = await fetch('/api/v1/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(session as any).accessToken}`
          },
          body: JSON.stringify({ productId: productId, quantity: 1 })
        });

        if (!res.ok) throw new Error("Failed to add to database cart");
        
        mutate('/api/v1/cart'); // SWR আপডেট
        toast.success("Added to cart successfully!");
      } 
      // ২. যদি লগইন না থাকে, তবে লোকাল স্টোরেজে (Guest Cart) সেভ হবে
      else {
        const cartItem = {
          productId: productId,
          name: product.name,
          price: product.newPrice || product.price, // প্রাইস ভ্যালু সেট করা
          imageUrl: product.imageUrl,
          quantity: 1
        };

        // আগের কার্ট ডাটা নিয়ে আসা
        const existingCartStr = localStorage.getItem('guestCart');
        let existingCart = existingCartStr ? JSON.parse(existingCartStr) : [];

        // চেক করা এই প্রোডাক্ট আগেই কার্টে আছে কি না
        const existingItemIndex = existingCart.findIndex((item: any) => item.productId === productId);

        if (existingItemIndex > -1) {
          existingCart[existingItemIndex].quantity += 1; // থাকলে শুধু কোয়ান্টিটি বাড়বে
        } else {
          existingCart.push(cartItem); // না থাকলে নতুন করে অ্যাড হবে
        }

        // আপডেট করা কার্ট আবার লোকাল স্টোরেজে সেভ করা
        localStorage.setItem('guestCart', JSON.stringify(existingCart));
        
        // Navbar এর কার্ট আইকন আপডেট করার জন্য ইভেন্ট ট্রিগার করা
        window.dispatchEvent(new Event('cartUpdated')); 
        toast.success("Added to cart successfully!");
      }
    } catch (err) {
      toast.error("Could not add to cart");
      console.error(err);
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      className="bg-white rounded-none shadow-sm hover:shadow-md border border-zinc-100 overflow-hidden group flex flex-col h-full relative transition-shadow"
    >
      {/* Discount Badge */}
      {product.discount && (
        <Badge className="absolute top-3 left-3 z-10 bg-rose-600 hover:bg-rose-700 text-white border-none rounded-none text-[10px] font-bold uppercase tracking-widest px-2.5 py-1">
          {product.discount} OFF
        </Badge>
      )}

      {/* Image Section */}
      <Link href={`/product/${productId}`} className="relative h-56 w-full bg-zinc-50 block overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-contain p-4 transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-zinc-300 text-xs uppercase tracking-widest font-semibold">
            No Image
          </div>
        )}
        
        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-zinc-900/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Button variant="secondary" size="sm" className="opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 rounded-none uppercase tracking-widest text-[10px] font-bold h-9">
                <Eye size={14} className="mr-2"/> View Details
            </Button>
        </div>
      </Link>

      {/* Content Section */}
      <div className="p-4 md:p-5 flex flex-col flex-grow">
        {/* Category */}
        {product.category && (
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-800 mb-1.5">{product.category}</p>
        )}

        <Link href={`/product/${productId}`} className="block">
          <h3 className="font-semibold text-zinc-900 mb-2 line-clamp-2 hover:text-emerald-800 transition-colors text-sm" title={product.name}>
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center mb-3">
            <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12} fill={i < (product.rating || 4) ? "currentColor" : "none"} className={i >= (product.rating || 4) ? "text-zinc-200" : ""} />
                ))}
            </div>
            <span className="text-[10px] text-zinc-400 ml-1.5 font-medium">({product.reviewsCount || 0})</span>
        </div>

        <div className="mt-auto flex items-end justify-between">
          <div className="flex flex-col">
             {product.oldPrice && (
                <span className="text-[11px] text-zinc-400 line-through mb-0.5">৳ {product.oldPrice}</span>
             )}
             <span className="text-base font-bold text-zinc-900">৳ {product.newPrice || product.price}</span>
          </div>

          <Button 
            size="icon" 
            className="rounded-none bg-zinc-100 text-zinc-600 hover:bg-emerald-800 hover:text-white transition-colors h-10 w-10 disabled:opacity-50"
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            title={product.stock <= 0 ? "Out of Stock" : "Add to Bag"}
          >
            <ShoppingCart size={16} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};