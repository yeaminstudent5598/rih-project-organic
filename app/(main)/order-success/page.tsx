// app/(main)/order-success/page.tsx
'use client';

import React, { Suspense } from 'react'; // Suspense ইম্পোর্ট করুন
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';

// ১. মেইন কন্টেন্টকে আলাদা একটি কম্পোনেন্টে নিয়ে আসলাম
function OrderSuccessContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get('id');

    return (
        <div className="max-w-md w-full bg-white p-8 md:p-10 text-center border border-zinc-100 shadow-sm">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>
            
            <h1 className="text-2xl font-bold text-zinc-900 mb-2">Order Confirmed!</h1>
            <p className="text-sm text-zinc-500 mb-6">
                Thank you for your purchase. Your order has been received and is being processed.
            </p>

            {orderId && (
                <div className="bg-zinc-50 border border-zinc-200 p-4 mb-8 text-sm">
                    <span className="text-zinc-500">Order ID: </span>
                    <span className="font-bold text-zinc-900">#{orderId.slice(-6).toUpperCase()}</span>
                </div>
            )}

            <Link href="/products">
                <Button className="w-full bg-zinc-900 hover:bg-emerald-800 rounded-none h-12 uppercase tracking-widest text-xs font-bold transition-colors">
                    Continue Shopping <ArrowRight size={16} className="ml-2" />
                </Button>
            </Link>
        </div>
    );
}

// ২. মেইন পেজ কম্পোনেন্ট যা Suspense দিয়ে ঘেরা থাকবে
export default function OrderSuccessPage() {
    return (
        <div className="min-h-[70vh] flex items-center justify-center bg-zinc-50 p-4">
            <Suspense fallback={
                <div className="text-center">
                    <Loader2 className="animate-spin h-8 w-8 text-emerald-800 mx-auto mb-2" />
                    <p className="text-xs text-zinc-400">Loading Order Details...</p>
                </div>
            }>
                <OrderSuccessContent />
            </Suspense>
        </div>
    );
}