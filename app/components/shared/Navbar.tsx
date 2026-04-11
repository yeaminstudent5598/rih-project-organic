// app/components/shared/Navbar.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Search, Truck, User, ShoppingCart, Home, List } from 'lucide-react';
import { motion, type TargetAndTransition } from 'framer-motion';
import Marquee from "react-fast-marquee";
import { cn } from '@/app/lib/utils';
import { useSession, signOut } from "next-auth/react";

// 🟢 Category Interface
interface Category {
  _id: string;
  name: string;
  slug: string;
}

// Motion Effects
const iconHoverEffect: TargetAndTransition = { scale: 1.1, transition: { type: "spring", stiffness: 300 } };

// Mobile nav links
const mobileNavLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Shop', href: '/products', icon: List },
    { name: 'Account', href: '/login', icon: User },
    { name: 'Cart', href: '/cart', icon: ShoppingCart },
    { name: 'Search', href: '#', icon: Search },
];

const MotionImage = motion(Image);

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const cartItemCount = 0; // Placeholder
  const { data: session } = useSession();

  // 🟢 Dynamic Categories State
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 🟢 Fetch Categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        const json = await res.json();
        
        if (json.success && json.data) {
          setCategories(json.data);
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
    <>
      <header className="w-full sticky top-0 z-50 bg-white hidden md:block">
        {/* Top Bar - Ultra Minimal Dark */}
        <div className="bg-zinc-950 text-zinc-100 py-2">
          <div className="max-w-[1440px] mx-auto flex justify-between items-center px-4 md:px-8 text-xs font-light tracking-widest">
            <div className="flex items-center gap-2 flex-shrink-0 text-amber-500">
              <Phone size={14} />
              <span className="text-zinc-100">+880193736283</span>
            </div>
            <div className="hidden md:block flex-grow overflow-hidden mx-8">
              <Marquee pauseOnHover={true} speed={35} gradient={false}>
                <span className="mx-12">DISCOVER EXCLUSIVE SAUDI ABAYAS & PREMIUM ARABIAN DATES. FAST DELIVERY ACROSS BANGLADESH. ✨</span>
              </Marquee>
            </div>
          </div>
        </div>

        {/* Main Header - Clean White */}
        <div className="bg-white py-5">
          <div className="max-w-[1440px] mx-auto flex justify-between items-center px-4 md:px-8 gap-6">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0 -ml-2 md:-ml-4">
              <MotionImage
                src="https://i.ibb.co/vxsq679p/Gemini-Generated-Image-deyncbdeyncbdeyn-removebg-preview.png"
                alt="Brand Logo"
                className="h-12 md:h-14 w-auto object-contain"
                whileHover={{ scale: 1.02 }}
                width={150}
                height={56}
                priority
              />
            </Link>

            {/* Desktop Search - Minimalist */}
            <form className="flex-grow max-w-2xl hidden md:flex mx-8" onSubmit={(e) => e.preventDefault()}>
              <div className="flex w-full border border-zinc-200 rounded-sm overflow-hidden focus-within:border-zinc-500 transition-colors">
                <Input 
                  type="search" 
                  placeholder="Search abayas, hijabs, or dates..." 
                  className="border-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-zinc-50 text-sm shadow-none rounded-none" 
                />
                <Button type="submit" variant="ghost" className="bg-zinc-50 hover:bg-zinc-100 text-zinc-600 rounded-none px-6">
                  <Search size={18} />
                </Button>
              </div>
            </form>

            {/* Desktop Icons - Sleek & Thin */}
            <div className="hidden md:flex items-center gap-6 flex-shrink-0 text-zinc-700">
              <motion.div whileHover={iconHoverEffect}>
                <Link href="/dashboard/orders" className="flex items-center gap-2 hover:text-amber-600 transition-colors text-sm font-medium">
                  <Truck size={20} strokeWidth={1.5} />
                  <span className="hidden lg:block">Track Order</span>
                </Link>
              </motion.div>

              {session?.user ? (
                <div className="flex items-center gap-4">
                  <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <User size={20} strokeWidth={1.5} />
                    <span className="hidden lg:block">{session.user.name}</span>
                  </motion.div>
                  <button onClick={() => signOut({ callbackUrl: "/" })} className="text-xs text-zinc-500 hover:text-red-600 transition-colors uppercase tracking-wider font-semibold">
                    Logout
                  </button>
                </div>
              ) : (
                <motion.div whileHover={iconHoverEffect}>
                  <Link href="/login" className="flex items-center gap-2 hover:text-amber-600 transition-colors text-sm font-medium">
                    <User size={20} strokeWidth={1.5} />
                    <span className="hidden lg:block">Sign In</span>
                  </Link>
                </motion.div>
              )}

              {/* Cart */}
              <motion.div whileHover={iconHoverEffect}>
                <Link href="/cart" className="relative hover:text-amber-600 transition-colors">
                  <ShoppingCart size={22} strokeWidth={1.5} />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-zinc-900 text-white rounded-full h-4 w-4 flex items-center justify-center text-[10px] font-bold">
                      {cartItemCount}
                    </span>
                  )}
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Desktop Category Links - High-End Fashion Style */}
        <nav className="bg-white border-y border-zinc-100 hidden md:flex min-h-[46px]">
          <div className="max-w-[1440px] mx-auto px-4 md:px-8 w-full flex items-center">
            <ul className="flex flex-wrap items-center justify-start gap-x-8 gap-y-2 py-3.5">
              <li>
                <Link href="/products" className={cn(
                    "text-xs font-semibold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors duration-300",
                    pathname === '/products' && 'text-zinc-900 border-b border-zinc-900 pb-1'
                  )}>
                  All
                </Link>
              </li>

              {/* 🟢 Render Dynamic Categories */}
              {isLoading ? (
                // Loading Skeleton (Optional: looks professional while fetching)
                Array.from({ length: 4 }).map((_, i) => (
                  <li key={i} className="h-4 w-24 bg-zinc-100 animate-pulse rounded"></li>
                ))
              ) : (
                categories.map((category) => {
                  const href = `/category/${category.slug}`;
                  return (
                    <li key={category._id}>
                      <Link href={href} className={cn(
                          "text-xs font-semibold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors duration-300 whitespace-nowrap",
                          pathname === href && 'text-zinc-900 border-b border-zinc-900 pb-1'
                        )}>
                        {category.name}
                      </Link>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </nav>
      </header>

      {/* Mobile Bottom Navigation */}
      <div className="block md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 shadow-[0_-5px_10px_rgba(0,0,0,0.02)]">
         <nav className="flex justify-around items-stretch h-16">
          {mobileNavLinks.map((link) => {
            const isActive = (link.href === '/' && pathname === '/') || (link.href !== '/' && link.href !== '#' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  "flex flex-col items-center justify-center text-[10px] font-medium transition-colors w-full uppercase tracking-wider",
                  isActive ? "text-amber-600" : "text-zinc-400 hover:text-zinc-800"
                )}
              >
                <link.icon size={20} strokeWidth={isActive ? 2 : 1.5} className="mb-1" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
};

export default Navbar;