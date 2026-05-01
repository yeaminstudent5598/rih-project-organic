// app/(main)/cart/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import useSWR, { mutate } from 'swr';
import { fetcher } from '@/app/lib/fetcher';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Trash2, Plus, Minus, ArrowRight, Loader2, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import Image from 'next/image';

export default function CartPage() {
    const { data: session, status } = useSession();
    const token = (session as any)?.accessToken;

    // 🟢 States
    const [localCartItems, setLocalCartItems] = useState<any[]>([]);
    const [isMounted, setIsMounted] = useState(false); // Hydration ফিক্স করার জন্য

    // 🟢 Fetch DB Cart for Logged-in Users
    const { data: cartRes, isLoading: isDbCartLoading } = useSWR(
        token ? '/api/v1/cart' : null, 
        (url) => fetcher(url, token)
    );

    // 🟢 Fetch Local Cart for Guest Users
    useEffect(() => {
        setIsMounted(true);
        if (status === 'unauthenticated') {
            const guestCartStr = localStorage.getItem('guestCart');
            if (guestCartStr) {
                setLocalCartItems(JSON.parse(guestCartStr));
            }
        }
    }, [status]);

    // 🟢 Unified Cart Data (DB + Local Storage)
    let displayItems: any[] = [];
    if (session?.user) {
        displayItems = cartRes?.data?.items?.map((item: any) => ({
            productId: item.product._id,
            name: item.product.name,
            price: item.price,
            imageUrl: item.product.imageUrl,
            quantity: item.quantity
        })) || [];
    } else {
        displayItems = localCartItems;
    }

    const subTotal = displayItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    // 🟢 Update Quantity (Supports both Guest & User)
    const updateQty = async (productId: string, type: 'increment' | 'decrement') => {
        if (session?.user) {
            // ডাটাবেস আপডেট
            try {
                await fetch('/api/v1/cart', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ productId, type })
                });
                mutate('/api/v1/cart');
            } catch (e) { 
                toast.error("Failed to update quantity"); 
            }
        } else {
            // লোকাল স্টোরেজ আপডেট
            let updatedCart = [...localCartItems];
            const itemIndex = updatedCart.findIndex(i => i.productId === productId);
            
            if (itemIndex > -1) {
                if (type === 'increment') {
                    updatedCart[itemIndex].quantity += 1;
                } else {
                    if (updatedCart[itemIndex].quantity > 1) {
                        updatedCart[itemIndex].quantity -= 1;
                    } else {
                        updatedCart.splice(itemIndex, 1); // ১ এর কম হলে রিমুভ
                    }
                }
                setLocalCartItems(updatedCart);
                localStorage.setItem('guestCart', JSON.stringify(updatedCart));
                window.dispatchEvent(new Event('cartUpdated'));
            }
        }
    };

    // 🟢 Remove Item (Supports both Guest & User)
    const removeItem = async (productId: string) => {
        if (session?.user) {
            // ডাটাবেস থেকে রিমুভ
            try {
                await fetch('/api/v1/cart', {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ productId })
                });
                mutate('/api/v1/cart');
                toast.success("Item removed from cart");
            } catch (e) { 
                toast.error("Failed to remove item"); 
            }
        } else {
            // লোকাল স্টোরেজ থেকে রিমুভ
            const updatedCart = localCartItems.filter(i => i.productId !== productId);
            setLocalCartItems(updatedCart);
            localStorage.setItem('guestCart', JSON.stringify(updatedCart));
            window.dispatchEvent(new Event('cartUpdated'));
            toast.success("Item removed from cart");
        }
    };

    // 🟢 Loading State
    if (!isMounted || (status === 'loading') || (session && isDbCartLoading)) {
        return (
            <div className="min-h-[60vh] flex justify-center items-center bg-zinc-50">
                <Loader2 className="animate-spin h-10 w-10 text-emerald-800" />
            </div>
        );
    }

    // 🟢 Empty Cart State
    if (displayItems.length === 0) {
        return (
            <div className="min-h-[70vh] flex flex-col justify-center items-center bg-zinc-50 px-4 text-center">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 border border-zinc-100">
                    <ShoppingBag size={40} className="text-zinc-300"/>
                </div>
                <h2 className="text-2xl font-bold text-zinc-900 mb-3 uppercase tracking-widest">Your Bag is Empty</h2>
                <p className="text-zinc-500 mb-8 text-sm font-light max-w-md">
                    Explore our premium collections and add your favorite items to your shopping bag.
                </p>
                <Link href="/products">
                    <Button className="bg-zinc-900 hover:bg-emerald-800 text-white rounded-none uppercase tracking-widest text-xs px-10 h-14 shadow-md transition-colors">
                        Continue Shopping
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <section className="py-10 md:py-20 bg-zinc-50 min-h-screen">
            <div className="max-w-[1200px] mx-auto px-4 md:px-8">
                
                <div className="mb-10 text-center md:text-left">
                    <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight uppercase">Shopping Bag</h1>
                    <div className="w-12 h-0.5 bg-emerald-800 mt-4 mx-auto md:mx-0"></div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    
                    {/* ── Left Column: Cart Items ── */}
                    <div className="lg:col-span-8 space-y-4">
                        <div className="bg-white border border-zinc-100 shadow-sm">
                            {/* Header Row (Desktop Only) */}
                            <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-zinc-100 bg-zinc-50 text-xs font-bold uppercase tracking-widest text-zinc-500">
                                <div className="col-span-6">Product</div>
                                <div className="col-span-3 text-center">Quantity</div>
                                <div className="col-span-2 text-right">Total</div>
                                <div className="col-span-1"></div>
                            </div>

                            {/* Items */}
                            {displayItems.map((item: any) => (
                                <div key={item.productId} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 md:p-6 border-b border-zinc-100 last:border-b-0 items-center relative">
                                    
                                    {/* Mobile Remove Button */}
                                    <button 
                                        onClick={() => removeItem(item.productId)} 
                                        className="md:hidden absolute top-4 right-4 text-zinc-400 hover:text-rose-500"
                                    >
                                        <Trash2 size={18}/>
                                    </button>

                                    {/* Product Info */}
                                    <div className="col-span-1 md:col-span-6 flex gap-4 items-center">
                                        <div className="relative h-24 w-24 bg-zinc-100 border border-zinc-200 flex-shrink-0">
                                            {item.imageUrl ? (
                                                <Image src={item.imageUrl} alt={item.name} fill className="object-cover"/>
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-400">No Img</div>
                                            )}
                                        </div>
                                        <div className="flex flex-col pr-6 md:pr-0">
                                            <h3 className="font-bold text-zinc-900 text-sm md:text-base leading-tight mb-1">{item.name}</h3>
                                            <p className="text-zinc-500 text-sm">৳ {item.price}</p>
                                        </div>
                                    </div>

                                    {/* Quantity Controls */}
                                    <div className="col-span-1 md:col-span-3 flex md:justify-center items-center mt-2 md:mt-0">
                                        <div className="flex items-center h-10 w-28 border border-zinc-200 bg-zinc-50">
                                            <button 
                                                onClick={() => updateQty(item.productId, 'decrement')} 
                                                className="flex-1 h-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors"
                                            >
                                                <Minus size={14}/>
                                            </button>
                                            <span className="w-10 text-center font-bold text-sm text-zinc-900">
                                                {item.quantity}
                                            </span>
                                            <button 
                                                onClick={() => updateQty(item.productId, 'increment')} 
                                                className="flex-1 h-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors"
                                            >
                                                <Plus size={14}/>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Item Total */}
                                    <div className="col-span-1 md:col-span-2 md:text-right hidden md:block">
                                        <span className="font-bold text-emerald-800">৳ {item.price * item.quantity}</span>
                                    </div>

                                    {/* Desktop Remove Button */}
                                    <div className="col-span-1 hidden md:flex justify-end">
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            onClick={() => removeItem(item.productId)} 
                                            className="text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                                        >
                                            <Trash2 size={18}/>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ── Right Column: Order Summary ── */}
                    <div className="lg:col-span-4">
                        <div className="bg-white p-6 md:p-8 border border-zinc-100 shadow-sm sticky top-28">
                            <h2 className="text-lg font-bold text-zinc-900 uppercase tracking-widest mb-6">Order Summary</h2>
                            
                            <div className="space-y-4 mb-6 text-sm text-zinc-600">
                                <div className="flex justify-between">
                                    <span>Subtotal ({displayItems.length} items)</span>
                                    <span className="font-medium text-zinc-900">৳ {subTotal}</span>
                                </div>
                                <div className="flex justify-between text-xs text-zinc-400 pb-4">
                                    <span>Shipping & Taxes</span>
                                    <span>Calculated at checkout</span>
                                </div>
                                <Separator className="bg-zinc-100" />
                                <div className="flex justify-between font-bold text-xl text-zinc-900 pt-2">
                                    <span>Estimated Total</span>
                                    <span className="text-emerald-800">৳ {subTotal}</span>
                                </div>
                            </div>

                            <Link href="/checkout" className="block w-full">
                                <Button className="w-full bg-emerald-800 hover:bg-emerald-900 text-white rounded-none h-14 uppercase tracking-widest text-xs font-bold shadow-md transition-all">
                                    Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>

                            <div className="mt-6 text-center">
                                <Link href="/products" className="text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-emerald-800 transition-colors underline underline-offset-4">
                                    Continue Shopping
                                </Link>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}