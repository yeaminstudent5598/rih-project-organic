// app/(auth)/layout.tsx
import React, { ReactNode } from 'react';
import Link from 'next/link';

type AuthLayoutProps = {
  children: ReactNode;
};

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50">
      {/* 🟢 Premium Header */}
      <header className="h-16 px-4 md:px-8 border-b border-zinc-200 bg-white flex justify-between items-center shadow-sm sticky top-0 z-50">
        
        {/* হোমপেজে যাওয়ার লিংক */}
        <Link href="/" className="inline-block transition-transform hover:scale-105 duration-300">
          <h1 className="text-xl md:text-2xl font-bold text-zinc-900 uppercase tracking-widest">
            Rihlaal Braka
          </h1>
        </Link>

        <nav className="flex items-center gap-6">
          <Link href="/login" className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-emerald-800 transition-colors">
            Sign In
          </Link>
          <Link href="/register" className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-emerald-800 transition-colors">
            Create Account
          </Link>
        </nav>
      </header>

      {/* 🟢 Main Content */}
      <main className="flex-grow flex items-center justify-center">
        {children}
      </main>

      {/* 🟢 Premium Footer */}
      <footer className="py-6 border-t border-zinc-200 bg-white text-center text-[10px] uppercase tracking-widest font-bold text-zinc-400 mt-auto">
        <p>&copy; {new Date().getFullYear()} Rihlaal Braka Organic. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default AuthLayout;