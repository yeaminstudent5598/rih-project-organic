// app/(main)/product/[productId]/page.tsx
'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, Minus, Plus, ShoppingBag, Heart, Loader2, Truck, ShieldCheck, ChevronRight } from 'lucide-react';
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

    const { data: productRes, isLoading } = useSWR(
        productId ? `/api/products/${productId}` : null, 
        fetcher
    );
    
    const product = productRes?.data;

    const { data: relatedRes } = useSWR(
        product?.category ? `/api/products?category=${encodeURIComponent(product.category)}&limit=5` : null, 
        fetcher
    );
    
    const relatedProducts = relatedRes?.data?.filter((p: any) => p._id !== productId).slice(0, 4) || [];

    const handleAddToCart = async () => {
        if (!session) {
            toast.error("Please login to add items to cart");
            router.push('/login');
            return;
        }

        setIsAddingCart(true);
        try {
            const res = await fetch('/api/v1/cart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${(session as any).accessToken}`
                },
                body: JSON.stringify({ productId: product._id, quantity })
            });

            if(!res.ok) throw new Error("Failed to add");
            
            toast.success("Added to cart successfully!");
            mutate('/api/v1/cart');
        } catch (err) {
            toast.error("Could not add to cart");
        } finally {
            setIsAddingCart(false);
        }
    };

    const handleWishlist = async () => {
        if (!session) {
            toast.error("Login required");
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
            toast.success(data.message);
        } catch(err) {
            toast.error("Failed to update wishlist");
        } finally {
            setIsWishlisting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[70vh] flex flex-col justify-center items-center bg-white">
                <Loader2 className="animate-spin h-8 w-8 text-emerald-800 mb-4"/>
                <p className="text-xs uppercase tracking-widest text-zinc-400 font-medium">Loading Details...</p>
            </div>
        );
    }

    if (!productId || !product) {
        return (
            <div className="container mx-auto px-4 py-24 text-center min-h-[70vh] flex flex-col items-center justify-center">
                <h2 className="text-2xl font-light text-zinc-800 mb-2">Product Not Found</h2>
                <p className="text-zinc-500 mb-8 text-sm">The item you are looking for is unavailable or does not exist.</p>
                <Link href="/products">
                    <Button className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-none uppercase tracking-widest text-xs px-8 h-12">
                        Return to Shop
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <section className="py-8 md:py-16 bg-white min-h-screen">
            <div className="max-w-[1440px] mx-auto px-4 md:px-8">
                
                {/* Breadcrumb Navigation - Minimalist */}
                <nav className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-semibold text-zinc-400 mb-8">
                    <Link href="/" className="hover:text-zinc-900 transition-colors">Home</Link>
                    <ChevronRight size={12} />
                    <Link href={`/products`} className="hover:text-zinc-900 transition-colors">Shop</Link>
                    <ChevronRight size={12} />
                    <Link href={`/category/${product.category.toLowerCase().replace(/ /g, '-')}`} className="hover:text-zinc-900 transition-colors">
                        {product.category}
                    </Link>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start mb-16">
                    
                    {/* Image Gallery - Premium Aspect Ratio */}
                    <div className="sticky top-28 w-full aspect-[4/5] md:aspect-[3/4] bg-zinc-50 border border-zinc-100 relative group overflow-hidden">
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
                            <div className="absolute inset-0 flex items-center justify-center text-zinc-300 text-sm uppercase tracking-widest">
                                No Image Available
                            </div>
                        )}
                        {/* Discount Badge on Image */}
                        {product.discount && (
                            <div className="absolute top-4 left-4 bg-rose-600 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 shadow-sm">
                                {product.discount} Off
                            </div>
                        )}
                    </div>

                    {/* Product Details - Clean Typography */}
                    <div className="flex flex-col pt-2 md:pt-6">
                        <div className="mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-800 mb-2 block">
                                {product.category}
                            </span>
                            <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight leading-tight mb-4">
                                {product.name}
                            </h1>
                        </div>
                         
                        <div className="flex items-center gap-4 mb-6">
                            <div className="flex items-center gap-1 text-amber-500">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={16} fill={i < (product.rating || 4) ? "currentColor" : "none"} className={i < (product.rating || 4) ? "text-amber-500" : "text-zinc-200"} />
                                ))}
                            </div>
                            <span className="text-xs text-zinc-500 font-medium">({product.reviewsCount || 0} Reviews)</span>
                        </div>

                        <div className="flex items-baseline gap-4 mb-6">
                             <span className="text-3xl font-bold text-zinc-900">৳ {product.price}</span>
                             {product.oldPrice && <span className="text-lg text-zinc-400 line-through">৳ {product.oldPrice}</span>}
                        </div>

                        <p className="text-sm text-zinc-600 leading-relaxed font-light mb-8">
                            {product.description}
                        </p>

                        <Separator className="bg-zinc-100 mb-8" />

                        {/* Stock & Quantity */}
                        <div className="flex flex-col gap-6 mb-8">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-widest text-zinc-900">Quantity</span>
                                {product.stock > 0 
                                    ? <span className="text-xs font-semibold text-emerald-600 tracking-wide">In Stock ({product.stock})</span>
                                    : <span className="text-xs font-semibold text-rose-500 tracking-wide">Out of Stock</span>
                                }
                            </div>
                            
                            <div className="flex items-center h-12 w-32 border border-zinc-200 bg-zinc-50">
                                <button onClick={() => setQuantity(q => Math.max(1, q-1))} className="flex-1 h-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors disabled:opacity-50" disabled={product.stock <= 0}><Minus size={14}/></button>
                                <input type="text" value={quantity} readOnly className="w-10 text-center h-full bg-transparent text-sm font-semibold text-zinc-900 focus:outline-none"/>
                                <button onClick={() => setQuantity(q => q+1)} className="flex-1 h-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors disabled:opacity-50" disabled={product.stock <= 0 || quantity >= product.stock}><Plus size={14}/></button>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-4 mb-10">
                            <Button 
                                className="flex-1 h-14 bg-emerald-800 hover:bg-emerald-900 text-white rounded-none uppercase tracking-widest text-xs font-bold shadow-md transition-all disabled:bg-zinc-200 disabled:text-zinc-400"
                                onClick={handleAddToCart}
                                disabled={product.stock <= 0 || isAddingCart}
                            >
                                {isAddingCart ? <Loader2 className="animate-spin mr-3 h-5 w-5"/> : <ShoppingBag className="mr-3 h-5 w-5"/>}
                                {product.stock <= 0 ? "Out of Stock" : "Add to Bag"}
                            </Button>

                            <Button 
                                variant="outline" 
                                className={cn(
                                    "h-14 w-14 rounded-none border-zinc-200 flex items-center justify-center transition-colors",
                                    isWishlisting ? "opacity-50 cursor-not-allowed" : "hover:bg-rose-50 hover:border-rose-200 hover:text-rose-500"
                                )} 
                                onClick={handleWishlist} 
                                disabled={isWishlisting}
                            >
                                <Heart size={20} className={cn("transition-colors", isWishlisting ? "text-rose-500 fill-current" : "text-zinc-600")} />
                            </Button>
                        </div>

                        {/* Delivery & Assurance Info - Minimalist Card */}
                        <div className="bg-zinc-50 border border-zinc-100 p-5 space-y-4">
                            <div className="flex items-start gap-3">
                                <Truck size={18} className="text-emerald-800 mt-0.5 flex-shrink-0"/>
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 mb-1">Nationwide Delivery</h4>
                                    <p className="text-xs text-zinc-500 leading-relaxed">Inside Dhaka: 24-48 Hours. Outside Dhaka: 3-5 Days.</p>
                                </div>
                            </div>
                            <Separator className="bg-zinc-200" />
                            <div className="flex items-start gap-3">
                                <ShieldCheck size={18} className="text-emerald-800 mt-0.5 flex-shrink-0"/>
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 mb-1">Authenticity Guaranteed</h4>
                                    <p className="text-xs text-zinc-500 leading-relaxed">100% genuine products sourced directly from trusted suppliers.</p>
                                </div>
                            </div>
                        </div>

                        {/* Extra Meta Data */}
                        {product.weight && (
                            <div className="mt-6 text-xs text-zinc-500">
                                <span className="font-semibold text-zinc-700 uppercase tracking-wider mr-2">Weight/Size:</span> {product.weight}
                            </div>
                        )}
                    </div>
                </div>

                {/* Tabs Section - Premium Editorial Look */}
                <div className="mt-16 pt-16 border-t border-zinc-100">
                    <Tabs defaultValue="description" className="w-full max-w-4xl mx-auto">
                        <TabsList className="flex flex-wrap w-full border-b border-zinc-200 bg-transparent h-auto p-0 mb-8 justify-center gap-8">
                            <TabsTrigger 
                                value="description" 
                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-800 data-[state=active]:bg-transparent data-[state=active]:text-zinc-900 text-zinc-500 font-bold uppercase tracking-widest text-xs py-4 px-0 transition-all"
                            >
                                Details & Ingredients
                            </TabsTrigger>
                            <TabsTrigger 
                                value="reviews" 
                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-800 data-[state=active]:bg-transparent data-[state=active]:text-zinc-900 text-zinc-500 font-bold uppercase tracking-widest text-xs py-4 px-0 transition-all"
                            >
                                Customer Reviews
                            </TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="description" className="animate-in fade-in duration-500">
                            <div className="prose prose-zinc max-w-none text-zinc-600 font-light leading-loose text-sm md:text-base text-center md:text-left">
                                <p>{product.description}</p>
                                {product.ingredients && product.ingredients.length > 0 && (
                                    <div className="mt-8 p-6 bg-zinc-50 border border-zinc-100">
                                        <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-900 mb-3">Key Ingredients</h4>
                                        <p>{product.ingredients.join(', ')}</p>
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                        
                        <TabsContent value="reviews" className="animate-in fade-in duration-500">
                            <div className="text-center py-12">
                                <p className="text-zinc-500 italic font-light text-sm">No reviews have been published for this product yet.</p>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
                
                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <div className="mt-20 pt-16 border-t border-zinc-100">
                        <div className="text-center mb-10">
                            <h2 className="text-xl md:text-2xl font-bold uppercase tracking-widest text-zinc-900">You May Also Like</h2>
                            <div className="w-12 h-0.5 bg-emerald-800 mx-auto mt-4"></div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
                            {relatedProducts.map((p: any) => (
                                <ProductCard key={p._id} product={p} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}