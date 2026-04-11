// src/components/shared/Footer.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Youtube,
  ArrowRight
} from 'lucide-react';

interface Category {
  _id: string;
  name: string;
  slug: string;
}

// Quick Links (এগুলো ফিক্সড পেজ)
const quickLinks = [
  { name: 'Home', href: '/' },
  { name: 'Shop Collection', href: '/products' },
  { name: 'Track Order', href: '/dashboard/orders' },
  { name: 'About Rihlaal', href: '/about' },
  { name: 'Contact Us', href: '/contact' },
  { name: 'Terms & Policies', href: '/policies' },
];

const Footer = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 🟢 Fetch Categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        const json = await res.json();
        
        if (json.success && json.data) {
          // ফুটারে বেশি লম্বা লিস্ট না করে শুধু প্রথম ৫টি ক্যাটাগরি দেখাচ্ছি
          setCategories(json.data.slice(0, 5));
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <footer className="bg-zinc-950 text-zinc-400 pt-20 pb-8 border-t border-zinc-900 mt-auto">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">

          {/* Column 1: Brand Info */}
          <div className="space-y-6 lg:pr-8">
            <Link href="/" className="inline-block">
              <div className="text-2xl font-bold text-white uppercase tracking-widest">
                Rihlaal<span className="text-emerald-700">.</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed font-light">
              Experience the finest blend of modest Arabian elegance and pure organic wellness. We bring authenticity and luxury directly to your doorstep across Bangladesh.
            </p>
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 group">
                <MapPin size={18} className="text-emerald-700 mt-0.5 flex-shrink-0 group-hover:text-white transition-colors" />
                <span className="text-sm font-light">House #123, Road #4, Dhaka, Bangladesh</span>
              </div>
              <div className="flex items-center gap-3 group">
                <Phone size={18} className="text-emerald-700 flex-shrink-0 group-hover:text-white transition-colors" />
                <span className="text-sm font-light hover:text-white transition-colors">
                  <a href="tel:+880193736283">+880 1937-36283</a>
                </span>
              </div>
              <div className="flex items-center gap-3 group">
                <Mail size={18} className="text-emerald-700 flex-shrink-0 group-hover:text-white transition-colors" />
                <span className="text-sm font-light hover:text-white transition-colors">
                  <a href="mailto:support@rihlaalbraka.com">support@rihlaalbraka.com</a>
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:pl-8">
            <h3 className="text-xs font-bold text-white mb-6 uppercase tracking-widest">Explore</h3>
            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-sm font-light hover:text-white transition-colors duration-300 flex items-center gap-2 group">
                    <span className="w-0 h-[1px] bg-emerald-700 group-hover:w-3 transition-all duration-300"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Dynamic Top Categories */}
          <div>
            <h3 className="text-xs font-bold text-white mb-6 uppercase tracking-widest">Collections</h3>
            <ul className="space-y-4">
              {isLoading ? (
                <li className="text-sm font-light text-zinc-600 animate-pulse">Loading...</li>
              ) : categories.length > 0 ? (
                categories.map((cat) => (
                  <li key={cat._id}>
                    <Link href={`/category/${cat.slug}`} className="text-sm font-light hover:text-white transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 h-[1px] bg-emerald-700 group-hover:w-3 transition-all duration-300"></span>
                      {cat.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-sm font-light text-zinc-600">No categories found</li>
              )}
              
              <li key="all-cat" className="pt-2">
                <Link href="/products" className="text-sm font-medium text-emerald-600 hover:text-emerald-500 transition-colors uppercase tracking-wider text-[10px] inline-block">
                  View All Categories &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter & Social */}
          <div>
            <h3 className="text-xs font-bold text-white mb-6 uppercase tracking-widest">Insider Access</h3>
            <p className="text-sm font-light mb-6 leading-relaxed">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>
            
            <form className="flex flex-col gap-3 mb-8" onSubmit={(e) => e.preventDefault()}>
              <div className="relative">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="bg-zinc-900 border-zinc-800 text-white rounded-none h-12 focus-visible:ring-1 focus-visible:ring-emerald-800 focus-visible:ring-offset-0 placeholder:text-zinc-600 px-4"
                  required
                />
                <Button type="submit" size="icon" variant="ghost" className="absolute right-0 top-0 h-12 w-12 text-zinc-400 hover:text-white hover:bg-transparent" aria-label="Subscribe">
                  <ArrowRight size={18} />
                </Button>
              </div>
            </form>

            <h3 className="text-[10px] font-bold text-zinc-500 mb-4 uppercase tracking-widest">Follow Our Journey</h3>
            <div className="flex gap-3">
              <a href="#" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center hover:bg-emerald-800 hover:border-emerald-800 hover:text-white transition-all duration-300"> 
                <Facebook size={16} /> 
              </a>
              <a href="#" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center hover:bg-emerald-800 hover:border-emerald-800 hover:text-white transition-all duration-300"> 
                <Instagram size={16} /> 
              </a>
              <a href="#" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center hover:bg-emerald-800 hover:border-emerald-800 hover:text-white transition-all duration-300"> 
                <Youtube size={16} /> 
              </a>
            </div>
          </div>

        </div>

        {/* --- Bottom Bar --- */}
        <div className="border-t border-zinc-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-light text-zinc-500">
          <p>
            &copy; {new Date().getFullYear()} Rihlaal Braka. All Rights Reserved.
          </p>
          <p>
            Crafted by <a href="https://pixelandcodeweb.vercel.app/" className="font-semibold text-zinc-300 hover:text-white uppercase tracking-wider transition-colors" target="_blank" rel="noopener noreferrer">Pixel & Code</a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;