// app/(user)/profile/layout.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { User, Package, KeyRound, LogOut, ChevronRight, Menu, X, Home } from 'lucide-react';
import { cn } from '@/app/lib/utils';
import { useSession, signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';

// 🟢 Home পেজে যাওয়ার অপশন যুক্ত করা হলো
const navLinks = [
  { name: 'Back to Store',    href: '/',                        icon: Home },
  { name: 'My Profile',       href: '/profile/info',            icon: User },
  { name: 'My Orders',        href: '/profile/orders',          icon: Package },
  { name: 'Change Password',  href: '/profile/change-password', icon: KeyRound },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const pathname  = usePathname();
  const router    = useRouter();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => signOut({ callbackUrl: '/' });

  const Sidebar = () => (
    <aside className="w-full space-y-3">
      {/* User Card */}
      <div className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {session?.user?.image ? (
              <Image src={session.user.image} alt="avatar" width={56} height={56} className="object-cover" />
            ) : (
              <User size={26} className="text-zinc-400" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-zinc-900 truncate text-sm">
              {session?.user?.name ?? 'Guest'}
            </p>
            <p className="text-xs text-zinc-400 truncate mt-0.5">
              {session?.user?.email}
            </p>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="bg-white border border-zinc-100 rounded-xl shadow-sm overflow-hidden">
        <ul>
          {navLinks.map((link, idx) => {
            // 🟢 হোমপেজ (/) এর জন্য শুধু এক্সেক্ট ম্যাচ চেক করা হচ্ছে
            const isActive = link.href === '/' 
                ? pathname === '/' 
                : (pathname === link.href || pathname.startsWith(link.href + '/'));
            
            return (
              <li
                key={link.href}
                className={cn(idx !== navLinks.length - 1 && 'border-b border-zinc-50')}
              >
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center justify-between px-5 py-3.5 text-sm font-medium transition-colors duration-150 group',
                    isActive
                      ? 'bg-amber-50 text-amber-700'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-emerald-800' // 🟢 Hover color update করা হলো
                  )}
                >
                  <div className="flex items-center gap-3">
                    <link.icon
                      size={17}
                      strokeWidth={isActive ? 2.2 : 1.7}
                      className={isActive ? 'text-amber-600' : 'text-zinc-400 group-hover:text-emerald-800'}
                    />
                    {link.name}
                  </div>
                  {isActive && <ChevronRight size={15} className="text-amber-500" />}
                </Link>
              </li>
            );
          })}

          {/* Logout */}
          <li className="border-t border-zinc-100">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-5 py-3.5 w-full text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors duration-150"
            >
              <LogOut size={17} strokeWidth={1.7} />
              Logout
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );

  return (
    <div className="min-h-screen bg-zinc-50/60 pb-20 md:pb-12">
      {/* Page Header */}
      <div className="bg-white border-b border-zinc-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-zinc-900 tracking-tight">My Account</h1>
            <p className="text-xs text-zinc-400 mt-0.5 uppercase tracking-widest">
              {navLinks.find(l => l.href !== '/' && pathname.startsWith(l.href))?.name ?? 'Profile'}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* 🟢 Desktop View: Back to Store Button */}
            <Link 
              href="/" 
              className="hidden md:flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-emerald-800 transition-colors border border-zinc-200 px-4 py-2 rounded-md hover:bg-zinc-50"
            >
              <Home size={14} />
              Store
            </Link>

            {/* Mobile sidebar toggle */}
            <button
              className="md:hidden p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex"
          >
            <motion.div
              className="absolute inset-0 bg-zinc-900/50 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 350, damping: 35 }}
              className="relative w-72 bg-zinc-50 h-full p-5 overflow-y-auto z-10"
            >
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Menu</span>
                <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-md bg-zinc-100 hover:bg-zinc-200 transition-colors">
                  <X size={16} className="text-zinc-600" />
                </button>
              </div>
              <Sidebar />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Layout */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Desktop Sidebar */}
          <div className="hidden md:block w-64 flex-shrink-0">
            <div className="sticky top-24">
              <Sidebar />
            </div>
          </div>

          {/* Content */}
          <main className="flex-1 min-w-0">
            <div className="bg-white border border-zinc-100 rounded-xl shadow-sm p-6 md:p-8 min-h-[480px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}