// app/(auth)/register/page.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState(''); // Email or Phone
  const [password, setPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const router = useRouter();

  // ম্যানুয়াল রেজিস্ট্রেশন হ্যান্ডলার
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // চেক করা ইউজার ইমেইল দিয়েছে নাকি ফোন নাম্বার (যদি @ থাকে তবে ইমেইল)
      const isEmail = identifier.includes('@');
      const payload = {
        name,
        password,
        ...(isEmail ? { email: identifier } : { phone: identifier })
      };

      const response = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        let errorMessage = data.message || 'Registration failed.';
        if (data.errors) {
             const fieldErrors = Object.values(data.errors).flat();
             errorMessage = fieldErrors[0] as string || 'Please check your inputs.';
        }
        throw new Error(errorMessage);
      }
      
      alert('Registration successful! Please log in.');
      router.push('/login');
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await signIn('google', { callbackUrl: '/' });
    } catch (err: any) {
      setError(err.message || 'Google Sign-In failed.');
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 px-4 py-10">
      <div className="w-full max-w-md">

        {/* Back to Home Button */}
        <Link href="/" className="inline-flex items-center text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-emerald-800 transition-colors mb-6">
          <ArrowLeft size={16} className="mr-2" /> Back to Store
        </Link>

        <div className="bg-white p-8 md:p-10 border border-zinc-100 shadow-sm w-full">
          
          {/* Logo Placeholder */}
          <div className="flex justify-center mb-8">
            <Link href="/">
              <Image 
                src="https://i.ibb.co/vxsq679p/Gemini-Generated-Image-deyncbdeyncbdeyn-removebg-preview.png" 
                alt="Rihlaal Braka Logo" 
                width={160} 
                height={60} 
                className="h-12 w-auto object-contain"
                priority
              />
            </Link>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-xl font-bold text-zinc-900 uppercase tracking-widest">Create Account</h2>
            <div className="w-10 h-0.5 bg-emerald-800 mx-auto mt-3"></div>
          </div>

          <button 
            onClick={handleGoogleSignIn}
            disabled={isLoading || isGoogleLoading}
            className="w-full bg-white border border-zinc-200 text-zinc-700 h-12 flex items-center justify-center gap-3 hover:bg-zinc-50 transition-colors text-[10px] font-bold uppercase tracking-widest rounded-none shadow-sm disabled:opacity-50"
          >
            {isGoogleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-4 h-4" />
            )}
            Sign Up with Google
          </button>

          <div className="relative flex items-center py-6">
            <div className="flex-grow border-t border-zinc-100"></div>
            <span className="flex-shrink-0 mx-4 text-zinc-400 text-[10px] uppercase tracking-widest font-bold">Or register with email/phone</span>
            <div className="flex-grow border-t border-zinc-100"></div>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider text-center mb-2 bg-rose-50 py-2.5 border border-rose-100">
                {error}
              </p>
            )}

            <div className="space-y-1.5">
              <label htmlFor="name" className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Full Name</label>
              <input 
                type="text" id="name" value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Abdullah Al Mamun" required 
                className="w-full border border-zinc-200 bg-zinc-50 p-3 text-sm focus:outline-none focus:border-emerald-800 transition-colors rounded-none"
                disabled={isLoading || isGoogleLoading}
              />
            </div>
            
            <div className="space-y-1.5">
              <label htmlFor="identifier" className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Email or Phone Number</label>
              <input 
                type="text" id="identifier" value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="017XXXXX or email@domain.com" required 
                className="w-full border border-zinc-200 bg-zinc-50 p-3 text-sm focus:outline-none focus:border-emerald-800 transition-colors rounded-none"
                disabled={isLoading || isGoogleLoading}
              />
            </div>
            
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Password (Min 6 chars)</label>
              <input 
                type="password" id="password" value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" required minLength={6}
                className="w-full border border-zinc-200 bg-zinc-50 p-3 text-sm focus:outline-none focus:border-emerald-800 transition-colors rounded-none"
                disabled={isLoading || isGoogleLoading}
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-zinc-900 text-white h-12 uppercase tracking-widest text-xs font-bold hover:bg-zinc-800 transition-colors mt-2 flex justify-center items-center rounded-none shadow-md disabled:opacity-70" 
              disabled={isLoading || isGoogleLoading}
            >
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-xs mt-8 text-center text-zinc-500">
            Already have an account?{' '}
            <Link href="/login" className="text-emerald-800 font-bold uppercase tracking-wider hover:underline underline-offset-4">
              Sign In Here
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}