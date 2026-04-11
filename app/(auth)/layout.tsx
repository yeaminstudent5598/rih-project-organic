// app/(auth)/layout.tsx
import React, { ReactNode } from 'react';
import Link from 'next/link';

type AuthLayoutProps = {
  children: ReactNode;
};

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* 🟢 Header with Tailwind */}
      <header className="p-4 border-b bg-white flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-bold text-green-700">Rihlaal Braka</h1>
        <nav className="flex gap-4">
          <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">
            Login
          </Link>
          <Link href="/register" className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">
            Register
          </Link>
        </nav>
      </header>

      {/* 🟢 Main Content */}
      <main className="flex-grow p-4 md:p-8 flex items-center justify-center">
        {children}
      </main>

      {/* 🟢 Footer with Updated Name and Dynamic Year */}
      <footer className="p-4 border-t bg-white text-center text-sm text-gray-500 mt-auto">
        <p>&copy; {new Date().getFullYear()} Rihlaal Braka Organic. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default AuthLayout;