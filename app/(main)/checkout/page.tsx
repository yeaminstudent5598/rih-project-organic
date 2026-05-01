// app/(main)/checkout/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from 'sonner';
import { Loader2, ArrowLeft, ShieldCheck, MapPin } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage() {
    const router = useRouter();
    const { data: session } = useSession();

    const [cartItems, setCartItems] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form States
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '', 
        address: '',
        city: 'Dhaka', 
        zip: ''
    });

    const shippingCost = formData.city.toLowerCase() === 'dhaka' ? 60 : 120; 

    // 🟢 Fetch Cart Data (Guest or User)
    useEffect(() => {
        const fetchCart = async () => {
            try {
                if (session?.user) {
                    const token = (session as any).accessToken;
                    const res = await fetch('/api/v1/cart', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    const json = await res.json();
                    
                    if (json.success && json.data?.items) {
                        const formattedItems = json.data.items.map((item: any) => ({
                            productId: item.product._id,
                            name: item.product.name,
                            price: item.price,
                            imageUrl: item.product.imageUrl,
                            quantity: item.quantity
                        }));
                        setCartItems(formattedItems);
                    }
                    
                    setFormData(prev => ({
                        ...prev,
                        name: session.user?.name || '',
                        email: session.user?.email || ''
                    }));
                } 
                else {
                    const localCart = localStorage.getItem('guestCart');
                    if (localCart) {
                        setCartItems(JSON.parse(localCart));
                    }
                }
            } catch (error) {
                console.error("Failed to load cart", error);
                toast.error("Failed to load cart items.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchCart();
    }, [session]);

    // 🟢 Calculations
    const subTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const totalAmount = subTotal + shippingCost;

    // 🟢 Generic Input Handler
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // 🟢 Submit Order Handler
    const handlePlaceOrder = async (e: React.FormEvent) => {
        e.preventDefault();

        if (cartItems.length === 0) {
            toast.error("Your cart is empty!");
            return;
        }

        if (!formData.name || !formData.phone || !formData.address || !formData.city) {
            toast.error("Please fill in all required delivery details.");
            return;
        }

        // 🟢 Phone Number Validation (Bangladeshi 11 digits, strictly starting with 01)
        const bdPhoneRegex = /^01[3-9]\d{8}$/;
        if (!bdPhoneRegex.test(formData.phone)) {
            toast.error("Please enter a valid 11-digit Bangladeshi phone number (e.g. 01712345678).");
            return;
        }

        setIsSubmitting(true);

        try {
            const orderPayload = {
                customerInfo: {
                    name: formData.name,
                    email: formData.email || "guest@example.com", 
                    phone: formData.phone,
                    address: formData.address,
                    city: formData.city,
                    zip: formData.zip || ""
                },
                items: cartItems.map(item => ({
                    product: item.productId,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    image: item.imageUrl
                })),
                totalAmount: totalAmount,
                shippingCost: shippingCost,
                paymentMethod: "COD", 
            };

            const headers: any = { 'Content-Type': 'application/json' };
            if (session) {
                headers['Authorization'] = `Bearer ${(session as any).accessToken}`;
            }

            const res = await fetch('/api/v1/orders', {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(orderPayload)
            });

            const json = await res.json();

            if (!res.ok) throw new Error(json.message || "Failed to place order");

            // 🟢 Order Successful -> Clear Local Storage & Update Navbar
            localStorage.removeItem('guestCart');
            localStorage.setItem('guestCart', JSON.stringify([])); 
            window.dispatchEvent(new Event('cartUpdated'));

            toast.success("Order Placed Successfully!");
            
            router.push(`/order-success?id=${json.data._id}`);

        } catch (error: any) {
            console.error("Order Error:", error);
            toast.error(error.message || "Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex justify-center items-center bg-zinc-50">
                <Loader2 className="animate-spin h-10 w-10 text-emerald-800" />
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col justify-center items-center bg-zinc-50 px-4 text-center">
                <h2 className="text-2xl font-bold text-zinc-900 mb-4">Your Cart is Empty</h2>
                <p className="text-zinc-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
                <Link href="/products">
                    <Button className="bg-emerald-800 hover:bg-emerald-900 rounded-none px-8 h-12 uppercase tracking-widest text-xs font-bold">
                        Continue Shopping
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <section className="py-10 md:py-16 bg-zinc-50 min-h-screen">
            <div className="max-w-[1200px] mx-auto px-4 md:px-8">
                
                <div className="mb-10">
                    <Link href="/products" className="inline-flex items-center text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-emerald-800 transition-colors">
                        <ArrowLeft size={16} className="mr-2" /> Continue Shopping
                    </Link>
                    <h1 className="text-3xl font-bold text-zinc-900 mt-4 tracking-tight">Checkout</h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    
                    {/* Left Column - Form */}
                    <div className="lg:col-span-7 space-y-8">
                        <div className="bg-white p-6 md:p-8 border border-zinc-100 shadow-sm">
                            <h2 className="text-lg font-bold text-zinc-900 uppercase tracking-widest mb-6 flex items-center">
                                <MapPin className="mr-2 h-5 w-5 text-emerald-800" /> Delivery Details
                            </h2>
                            
                            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-zinc-600">Full Name *</Label>
                                    <Input id="name" name="name" value={formData.name} onChange={handleInputChange} required placeholder="e.g. Abdullah Al Mamun" className="rounded-none h-12 bg-zinc-50 border-zinc-200 focus-visible:ring-emerald-800" />
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-zinc-600">Phone Number *</Label>
                                        <Input 
                                            id="phone" 
                                            name="phone" 
                                            type="tel"
                                            value={formData.phone} 
                                            onChange={(e) => {
                                                // 🟢 শুধুমাত্র Number এলাউ করবে এবং সর্বোচ্চ ১১ ডিজিট নিবে
                                                const onlyNums = e.target.value.replace(/[^0-9]/g, '');
                                                if (onlyNums.length <= 11) {
                                                    setFormData({ ...formData, phone: onlyNums });
                                                }
                                            }} 
                                            required 
                                            placeholder="017XXXXXXXX" 
                                            className="rounded-none h-12 bg-zinc-50 border-zinc-200 focus-visible:ring-emerald-800" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-zinc-600">Email Address (Optional)</Label>
                                        <Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="example@email.com" className="rounded-none h-12 bg-zinc-50 border-zinc-200 focus-visible:ring-emerald-800" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="city" className="text-xs font-bold uppercase tracking-wider text-zinc-600">City / District *</Label>
                                        <select 
                                            id="city" 
                                            name="city" 
                                            value={formData.city} 
                                            onChange={handleInputChange as any}
                                            required
                                            className="w-full rounded-none h-12 bg-zinc-50 border border-zinc-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-800 transition-colors"
                                        >
                                            <option value="Dhaka">Inside Dhaka (৳60)</option>
                                            <option value="Outside Dhaka">Outside Dhaka (৳120)</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="zip" className="text-xs font-bold uppercase tracking-wider text-zinc-600">Postal Code (Optional)</Label>
                                        <Input id="zip" name="zip" value={formData.zip} onChange={handleInputChange} placeholder="e.g. 1216" className="rounded-none h-12 bg-zinc-50 border-zinc-200 focus-visible:ring-emerald-800" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address" className="text-xs font-bold uppercase tracking-wider text-zinc-600">Detailed Address *</Label>
                                    <textarea 
                                        id="address" 
                                        name="address" 
                                        value={formData.address} 
                                        onChange={handleInputChange} 
                                        required 
                                        placeholder="House #, Road #, Area..." 
                                        rows={3}
                                        className="w-full rounded-none bg-zinc-50 border border-zinc-200 p-3 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-800 transition-colors"
                                    ></textarea>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Right Column - Order Summary */}
                    <div className="lg:col-span-5">
                        <div className="bg-white p-6 md:p-8 border border-zinc-100 shadow-sm sticky top-28">
                            <h2 className="text-lg font-bold text-zinc-900 uppercase tracking-widest mb-6">Order Summary</h2>
                            
                            {/* Product List */}
                            <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-200">
                                {cartItems.map((item, index) => (
                                    <div key={index} className="flex gap-4 items-center">
                                        <div className="relative w-16 h-16 bg-zinc-100 border border-zinc-200 rounded-sm flex-shrink-0">
                                            {item.imageUrl ? (
                                                <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-400">No Img</div>
                                            )}
                                            <span className="absolute -top-2 -right-2 bg-zinc-900 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold">
                                                {item.quantity}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-semibold text-zinc-800 truncate">{item.name}</h4>
                                            <p className="text-xs text-zinc-500 mt-1">৳ {item.price} x {item.quantity}</p>
                                        </div>
                                        <div className="font-bold text-zinc-900 text-sm">
                                            ৳ {item.price * item.quantity}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <Separator className="bg-zinc-100 mb-6" />

                            {/* Calculations */}
                            <div className="space-y-3 mb-6 text-sm">
                                <div className="flex justify-between text-zinc-600">
                                    <span>Subtotal</span>
                                    <span className="font-medium">৳ {subTotal}</span>
                                </div>
                                <div className="flex justify-between text-zinc-600">
                                    <span>Delivery Charge</span>
                                    <span className="font-medium">৳ {shippingCost}</span>
                                </div>
                                <Separator className="bg-zinc-100 my-2" />
                                <div className="flex justify-between text-lg font-bold text-zinc-900">
                                    <span>Total Amount</span>
                                    <span className="text-emerald-700">৳ {totalAmount}</span>
                                </div>
                            </div>

                            {/* Payment Method Info */}
                            <div className="bg-emerald-50 border border-emerald-100 p-4 mb-8 flex items-start gap-3">
                                <ShieldCheck className="h-5 w-5 text-emerald-700 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-900 mb-1">Cash on Delivery</h4>
                                    <p className="text-xs text-emerald-700 leading-relaxed">Pay with cash upon delivery. Safe and secure.</p>
                                </div>
                            </div>

                            <Button 
                                type="submit" 
                                form="checkout-form" 
                                disabled={isSubmitting}
                                className="w-full bg-emerald-800 hover:bg-emerald-900 text-white rounded-none h-14 uppercase tracking-widest text-xs font-bold shadow-md transition-all"
                            >
                                {isSubmitting ? (
                                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
                                ) : (
                                    `Confirm Order - ৳ ${totalAmount}`
                                )}
                            </Button>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}