// app/(main)/product/[productId]/page.tsx
'use client';

import React, { useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Star, Minus, Plus, ShoppingBag, Heart,
    Loader2, Truck, ShieldCheck, ChevronRight, ChevronDown
} from 'lucide-react';
import { ProductCard } from '@/app/components/shared/ProductCard';
import useSWR, { mutate } from 'swr';
import { fetcher } from '@/app/lib/fetcher';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import { cn } from '@/app/lib/utils';

export default function ProductDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session } = useSession();

    const rawId = Array.isArray(params.productId) ? params.productId[0] : params.productId;
    const productId = rawId && rawId !== 'undefined' ? rawId : null;

    const [quantity, setQuantity] = useState(1);
    const [isAddingCart, setIsAddingCart] = useState(false);
    const [isWishlisting, setIsWishlisting] = useState(false);
    const [wishlisted, setWishlisted] = useState(false);
    const [descOpen, setDescOpen] = useState(false);

    const { data: productRes, isLoading } = useSWR(
        productId ? `/api/products/${productId}` : null,
        fetcher
    );

    const product = productRes?.data;

    const { data: relatedRes } = useSWR(
        product?.category ? `/api/products?category=${encodeURIComponent(product.category)}&limit=5` : null,
        fetcher
    );

    const relatedProducts = relatedRes?.data?.filter((p: any) => p._id !== productId).slice(0, 8) || [];

    // 🟢 Updated Add To Cart Logic (Supports Guest & Logged In User)
    const handleAddToCart = async () => {
        setIsAddingCart(true);

        try {
            // ১. যদি ইউজার লগইন করা থাকে, তবে ডাটাবেসে কার্ট সেভ হবে
            if (session?.user) {
                const res = await fetch('/api/v1/cart', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${(session as any).accessToken}`
                    },
                    body: JSON.stringify({ productId: product._id, quantity })
                });

                if (!res.ok) throw new Error("Failed to add to database cart");
                mutate('/api/v1/cart'); // SWR আপডেট
            } 
            // ২. যদি লগইন না থাকে, তবে লোকাল স্টোরেজে (Guest Cart) সেভ হবে
            else {
                const cartItem = {
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    imageUrl: product.imageUrl,
                    quantity: quantity
                };

                // আগের কার্ট ডাটা নিয়ে আসা
                const existingCartStr = localStorage.getItem('guestCart');
                let existingCart = existingCartStr ? JSON.parse(existingCartStr) : [];

                // চেক করা এই প্রোডাক্ট আগেই কার্টে আছে কি না
                const existingItemIndex = existingCart.findIndex((item: any) => item.productId === product._id);

                if (existingItemIndex > -1) {
                    existingCart[existingItemIndex].quantity += quantity; // থাকলে শুধু কোয়ান্টিটি বাড়বে
                } else {
                    existingCart.push(cartItem); // না থাকলে নতুন করে অ্যাড হবে
                }

                // আপডেট করা কার্ট আবার লোকাল স্টোরেজে সেভ করা
                localStorage.setItem('guestCart', JSON.stringify(existingCart));
                
                // Navbar এর কার্ট আইকন আপডেট করার জন্য ইভেন্ট ট্রিগার করা
                window.dispatchEvent(new Event('cartUpdated')); 
            }

            toast.success("Added to cart successfully!");
        } catch (err) {
            toast.error("Could not add to cart");
            console.error(err);
        } finally {
            setIsAddingCart(false);
        }
    };

    // উইশলিস্টের জন্য লগইন বাধ্যতামূলক রাখা হয়েছে, কারণ এটি ইউজারের পার্সোনাল প্রেফারেন্স
    const handleWishlist = async () => {
        if (!session) {
            toast.error("Please login to save items to your wishlist");
            router.push('/login');
            return;
        }
        setIsWishlisting(true);
        try {
            const res = await fetch('/api/wishlist', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${(session as any).accessToken}`
                },
                body: JSON.stringify({ productId: product._id })
            });
            const data = await res.json();
            setWishlisted(prev => !prev);
            toast.success(data.message);
        } catch {
            toast.error("Failed to update wishlist");
        } finally {
            setIsWishlisting(false);
        }
    };

    /* ─── Loading ─── */
    if (isLoading) {
        return (
            <div className="min-h-[100dvh] flex flex-col justify-center items-center bg-white">
                <Loader2 className="animate-spin h-8 w-8 text-emerald-800 mb-4" />
                <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">Loading Details…</p>
            </div>
        );
    }

    /* ─── Not Found ─── */
    if (!productId || !product) {
        return (
            <div className="min-h-[100dvh] flex flex-col items-center justify-center px-6 text-center bg-white">
                <h2 className="text-2xl font-light text-zinc-800 mb-2">Product Not Found</h2>
                <p className="text-zinc-500 mb-8 text-sm">This item is unavailable or does not exist.</p>
                <Link href="/products">
                    <Button className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-none uppercase tracking-widest text-xs px-8 h-12">
                        Return to Shop
                    </Button>
                </Link>
            </div>
        );
    }

    const inStock = product.stock > 0;

    return (
        <>
            {/* ══════════════════════════════════════════
                MAIN PAGE
            ══════════════════════════════════════════ */}
            <section className="bg-white min-h-screen pb-28 md:pb-16">
                <div className="max-w-[1440px] mx-auto">

                    {/* ── Breadcrumb ── */}
                    <nav className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-semibold text-zinc-400 px-4 md:px-8 pt-4 pb-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
                        <Link href="/" className="hover:text-zinc-900 transition-colors shrink-0">Home</Link>
                        <ChevronRight size={10} className="shrink-0" />
                        <Link href="/products" className="hover:text-zinc-900 transition-colors shrink-0">Shop</Link>
                        <ChevronRight size={10} className="shrink-0" />
                        <Link href={`/category/${product.category.toLowerCase().replace(/ /g, '-')}`} className="hover:text-zinc-900 transition-colors shrink-0">
                            {product.category}
                        </Link>
                        <ChevronRight size={10} className="shrink-0" />
                        <span className="text-zinc-600 truncate max-w-[140px]">{product.name}</span>
                    </nav>

                    {/* ── Product Grid ── */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-12 lg:px-8 lg:py-10 items-start">

                        {/* ── IMAGE ── */}
                        <div className="lg:sticky lg:top-24 w-full">
                            {/* Mobile: full-bleed square; Desktop: 4/5 ratio */}
                            <div className="relative w-full aspect-square md:aspect-[4/5] bg-zinc-50 overflow-hidden group">
                                {product.imageUrl ? (
                                    <Image
                                        src={product.imageUrl}
                                        alt={product.name}
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        priority
                                        className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center text-zinc-300 text-xs uppercase tracking-widest">
                                        No Image
                                    </div>
                                )}

                                {/* Discount Badge */}
                                {product.discount && (
                                    <div className="absolute top-3 left-3 bg-rose-600 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 shadow-md">
                                        {product.discount} Off
                                    </div>
                                )}

                                {/* Mobile Wishlist floating button */}
                                <button
                                    onClick={handleWishlist}
                                    disabled={isWishlisting}
                                    className={cn(
                                        "lg:hidden absolute top-3 right-3 w-10 h-10 rounded-full shadow-md flex items-center justify-center transition-all active:scale-90",
                                        wishlisted ? "bg-rose-500" : "bg-white/90 backdrop-blur-sm"
                                    )}
                                >
                                    <Heart
                                        size={18}
                                        className={cn(
                                            "transition-colors",
                                            wishlisted ? "text-white fill-current" : "text-zinc-600"
                                        )}
                                    />
                                </button>
                            </div>
                        </div>

                        {/* ── DETAILS ── */}
                        <div className="flex flex-col px-4 pt-5 md:px-6 lg:px-0 lg:pt-2">

                            {/* Category + Name */}
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-800 mb-1.5 block">
                                {product.category}
                            </span>
                            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-zinc-900 tracking-tight leading-tight mb-3">
                                {product.name}
                            </h1>

                            {/* Ratings */}
                            <div className="flex items-center gap-3 mb-4">
                                <div className="flex items-center gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            size={14}
                                            fill={i < (product.rating || 4) ? "currentColor" : "none"}
                                            className={i < (product.rating || 4) ? "text-amber-400" : "text-zinc-200"}
                                        />
                                    ))}
                                </div>
                                <span className="text-[11px] text-zinc-400 font-medium">
                                    ({product.reviewsCount || 0} Reviews)
                                </span>
                            </div>

                            {/* Price */}
                            <div className="flex items-baseline gap-3 mb-4">
                                <span className="text-2xl md:text-3xl font-bold text-zinc-900">
                                    ৳ {product.price}
                                </span>
                                {product.oldPrice && (
                                    <span className="text-base text-zinc-400 line-through">
                                        ৳ {product.oldPrice}
                                    </span>
                                )}
                            </div>

                            {/* Description — collapsible on mobile */}
                            <div className="mb-5">
                                <p className={cn(
                                    "text-sm text-zinc-500 leading-relaxed font-light transition-all duration-300 overflow-hidden",
                                    descOpen ? "max-h-[500px]" : "max-h-[60px] md:max-h-none"
                                )}>
                                    {product.description}
                                </p>
                                <button
                                    onClick={() => setDescOpen(o => !o)}
                                    className="md:hidden flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-emerald-800 mt-1"
                                >
                                    {descOpen ? "Show Less" : "Read More"}
                                    <ChevronDown size={12} className={cn("transition-transform duration-200", descOpen && "rotate-180")} />
                                </button>
                            </div>

                            <Separator className="bg-zinc-100 mb-5" />

                            {/* Stock & Quantity Row */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center h-11 w-28 border border-zinc-200 bg-zinc-50">
                                    <button
                                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                        disabled={!inStock}
                                        className="flex-1 h-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 active:bg-zinc-100 transition-colors disabled:opacity-40"
                                    >
                                        <Minus size={13} />
                                    </button>
                                    <input
                                        type="text"
                                        value={quantity}
                                        readOnly
                                        className="w-9 text-center h-full bg-transparent text-sm font-bold text-zinc-900 focus:outline-none"
                                    />
                                    <button
                                        onClick={() => setQuantity(q => q + 1)}
                                        disabled={!inStock || quantity >= product.stock}
                                        className="flex-1 h-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 active:bg-zinc-100 transition-colors disabled:opacity-40"
                                    >
                                        <Plus size={13} />
                                    </button>
                                </div>

                                <span className={cn(
                                    "text-xs font-semibold tracking-wide",
                                    inStock ? "text-emerald-600" : "text-rose-500"
                                )}>
                                    {inStock ? `In Stock (${product.stock})` : "Out of Stock"}
                                </span>
                            </div>

                            {/* Actions — Desktop Only (mobile uses sticky bar) */}
                            <div className="hidden lg:flex gap-3 mb-8">
                                <Button
                                    className="flex-1 h-13 bg-emerald-800 hover:bg-emerald-900 text-white rounded-none uppercase tracking-widest text-xs font-bold shadow-md transition-all disabled:bg-zinc-200 disabled:text-zinc-400"
                                    onClick={handleAddToCart}
                                    disabled={!inStock || isAddingCart}
                                >
                                    {isAddingCart ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <ShoppingBag className="mr-2 h-4 w-4" />}
                                    {inStock ? "Add to Bag" : "Out of Stock"}
                                </Button>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        "h-13 w-13 rounded-none border-zinc-200 flex items-center justify-center transition-colors",
                                        wishlisted ? "bg-rose-50 border-rose-200 text-rose-500" : "hover:bg-rose-50 hover:border-rose-200 hover:text-rose-500"
                                    )}
                                    onClick={handleWishlist}
                                    disabled={isWishlisting}
                                >
                                    <Heart size={19} className={cn("transition-colors", wishlisted ? "text-rose-500 fill-current" : "text-zinc-600")} />
                                </Button>
                            </div>

                            {/* Delivery & Assurance */}
                            <div className="bg-zinc-50 border border-zinc-100 p-4 space-y-3.5 mb-4">
                                <div className="flex items-start gap-3">
                                    <Truck size={17} className="text-emerald-800 mt-0.5 shrink-0" />
                                    <div>
                                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-900 mb-0.5">
                                            Nationwide Delivery
                                        </h4>
                                        <p className="text-[11px] text-zinc-500 leading-relaxed">
                                            Inside Dhaka: 24–48 hrs · Outside Dhaka: 3–5 days
                                        </p>
                                    </div>
                                </div>
                                <Separator className="bg-zinc-200" />
                                <div className="flex items-start gap-3">
                                    <ShieldCheck size={17} className="text-emerald-800 mt-0.5 shrink-0" />
                                    <div>
                                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-900 mb-0.5">
                                            Authenticity Guaranteed
                                        </h4>
                                        <p className="text-[11px] text-zinc-500 leading-relaxed">
                                            100% genuine products from trusted suppliers.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Weight meta */}
                            {product.weight && (
                                <p className="text-[11px] text-zinc-400 mb-2">
                                    <span className="font-semibold text-zinc-600 uppercase tracking-wider mr-1.5">Weight / Size:</span>
                                    {product.weight}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* ── TABS ── */}
                    <div className="mt-10 pt-10 border-t border-zinc-100 px-4 md:px-8">
                        <Tabs defaultValue="description" className="w-full max-w-3xl mx-auto">
                            <TabsList className="flex w-full border-b border-zinc-200 bg-transparent h-auto p-0 mb-6 gap-0">
                                <TabsTrigger
                                    value="description"
                                    className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-800 data-[state=active]:bg-transparent data-[state=active]:text-zinc-900 text-zinc-400 font-bold uppercase tracking-widest text-[10px] py-3.5 px-2 transition-all"
                                >
                                    Details & Ingredients
                                </TabsTrigger>
                                <TabsTrigger
                                    value="reviews"
                                    className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-800 data-[state=active]:bg-transparent data-[state=active]:text-zinc-900 text-zinc-400 font-bold uppercase tracking-widest text-[10px] py-3.5 px-2 transition-all"
                                >
                                    Reviews ({product.reviewsCount || 0})
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="description" className="animate-in fade-in duration-300">
                                <div className="text-zinc-600 font-light leading-loose text-sm">
                                    <p>{product.description}</p>
                                    {product.ingredients && product.ingredients.length > 0 && (
                                        <div className="mt-6 p-4 bg-zinc-50 border border-zinc-100">
                                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-900 mb-2">Key Ingredients</h4>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {product.ingredients.map((ing: string, i: number) => (
                                                    <span key={i} className="text-[11px] bg-white border border-zinc-200 text-zinc-600 px-2.5 py-1 rounded-full">
                                                        {ing}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            <TabsContent value="reviews" className="animate-in fade-in duration-300">
                                <div className="text-center py-10">
                                    <Star size={32} className="text-zinc-200 mx-auto mb-3" />
                                    <p className="text-zinc-400 italic font-light text-sm">No reviews yet for this product.</p>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* ── RELATED PRODUCTS ── */}
                    {relatedProducts.length > 0 && (
                        <div className="mt-14 pt-10 border-t border-zinc-100">
                            <div className="px-4 md:px-8 mb-6">
                                <h2 className="text-base md:text-xl font-bold uppercase tracking-widest text-zinc-900">
                                    You May Also Like
                                </h2>
                                <div className="w-10 h-0.5 bg-emerald-800 mt-2"></div>
                            </div>

                            {/* Mobile: horizontal scroll; Desktop: grid */}
                            <div className="md:hidden flex gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide snap-x snap-mandatory">
                                {relatedProducts.map((p: any) => (
                                    <div key={p._id} className="snap-start shrink-0 w-[48vw] max-w-[200px]">
                                        <ProductCard product={p} />
                                    </div>
                                ))}
                            </div>

                            <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 gap-6 px-8">
                                {relatedProducts.map((p: any) => (
                                    <ProductCard key={p._id} product={p} />
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </section>

            {/* ══════════════════════════════════════════
                MOBILE STICKY BOTTOM BAR
                Hidden on lg+
            ══════════════════════════════════════════ */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-zinc-100 shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
                <div className="flex items-center gap-2.5 px-4 py-3 safe-area-bottom">
                    {/* Wishlist */}
                    <button
                        onClick={handleWishlist}
                        disabled={isWishlisting}
                        className={cn(
                            "h-13 w-13 shrink-0 border flex items-center justify-center transition-all active:scale-95 rounded-none",
                            wishlisted
                                ? "bg-rose-50 border-rose-200 text-rose-500"
                                : "border-zinc-200 text-zinc-600 hover:border-rose-200 hover:text-rose-400"
                        )}
                        style={{ minHeight: 52, minWidth: 52 }}
                    >
                        <Heart
                            size={20}
                            className={cn("transition-colors", wishlisted ? "fill-current text-rose-500" : "")}
                        />
                    </button>

                    {/* Add to Cart */}
                    <Button
                        className="flex-1 h-[52px] bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white rounded-none uppercase tracking-widest text-xs font-bold shadow-none transition-all active:scale-[0.98] disabled:bg-zinc-200 disabled:text-zinc-400"
                        onClick={handleAddToCart}
                        disabled={!inStock || isAddingCart}
                    >
                        {isAddingCart
                            ? <Loader2 className="animate-spin mr-2 h-4 w-4" />
                            : <ShoppingBag className="mr-2 h-4 w-4" />
                        }
                        {inStock ? "Add to Bag" : "Out of Stock"}
                    </Button>
                </div>
            </div>
        </>
    );
}