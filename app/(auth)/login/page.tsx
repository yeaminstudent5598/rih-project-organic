// app/(auth)/login/page.tsx
"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft } from "lucide-react";
import Image from "next/image";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const res = await signIn("credentials", {
      redirect: false,
      identifier, // Email or Phone
      password,
    });

    if (res?.error) {
      setError("Invalid Email/Phone or Password");
      setIsLoading(false);
    } else {
      router.push("/");
    }
  };

  const handleGoogleLogin = async () => {
    await signIn("google", { callbackUrl: "/" });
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
            <h1 className="text-xl font-bold text-zinc-900 uppercase tracking-widest">Welcome Back</h1>
            <div className="w-10 h-0.5 bg-emerald-800 mx-auto mt-3"></div>
          </div>

          {error && <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider text-center mb-6 bg-rose-50 py-2.5 border border-rose-100">{error}</p>}

          <form onSubmit={handleCredentialsLogin} className="flex flex-col gap-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Email or Phone Number</label>
              <input
                type="text"
                placeholder="e.g. 017XXXXX or email@domain.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full border border-zinc-200 bg-zinc-50 p-3 text-sm focus:outline-none focus:border-emerald-800 transition-colors rounded-none"
                required
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-zinc-200 bg-zinc-50 p-3 text-sm focus:outline-none focus:border-emerald-800 transition-colors rounded-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-800 text-white h-12 uppercase tracking-widest text-xs font-bold hover:bg-emerald-900 transition-colors mt-2 flex justify-center items-center rounded-none shadow-md"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : "Sign In Securely"}
            </button>
          </form>

          <div className="relative flex items-center py-6">
              <div className="flex-grow border-t border-zinc-100"></div>
              <span className="flex-shrink-0 mx-4 text-zinc-400 text-[10px] uppercase tracking-widest font-bold">Or</span>
              <div className="flex-grow border-t border-zinc-100"></div>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white border border-zinc-200 text-zinc-700 h-12 flex items-center justify-center gap-3 hover:bg-zinc-50 transition-colors text-[10px] font-bold uppercase tracking-widest rounded-none shadow-sm"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-4 h-4" />
            Continue with Google
          </button>

          <p className="text-xs mt-8 text-center text-zinc-500">
            New to Rihlaal Braka?{" "}
            <Link href="/register" className="text-emerald-800 font-bold uppercase tracking-wider hover:underline underline-offset-4">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}