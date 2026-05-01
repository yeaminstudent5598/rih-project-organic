'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
    ArrowLeft, User, MapPin, CreditCard, Printer, 
    Truck, Loader2, AlertTriangle, Calendar, Package,
    CheckCircle2, Mail, Phone
} from 'lucide-react';
import { toast } from 'sonner';

// Status Badge Helper
const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Delivered': return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200">{status}</Badge>;
      case 'Processing': return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200">{status}</Badge>;
      case 'Shipped': return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200">{status}</Badge>;
      case 'Pending': return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200">{status}</Badge>;
      case 'Cancelled': return <Badge variant="destructive" className="bg-red-500">{status}</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
};

export default function OrderDetailPage() {
    const params = useParams<{ orderId: string }>();
    const orderId = params.orderId;
    const router = useRouter();
    
    const { data: session, status } = useSession();
    const token = (session as any)?.accessToken;

    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (status === 'loading') return;

        if (!token) {
             setError("Unauthorized: Please login as admin");
             setLoading(false);
             return;
        }

        if (!orderId) return;

        const fetchOrder = async () => {
            try {
                const res = await fetch(`/api/v1/orders/${orderId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if(!res.ok) throw new Error(data.message || "Failed to load order");
                setOrder(data.data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [orderId, token, status]);

    const handleUpdateStatus = async (newStatus: string) => {
        if (!token) return;
        setUpdating(true);
        try {
            const res = await fetch(`/api/v1/orders/${orderId}`, {
                method: 'PATCH',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await res.json();
            if(!res.ok) throw new Error(data.message);
            
            setOrder(data.data);
            toast.success(`Order successfully marked as ${newStatus}`);
        } catch (err: any) {
            toast.error(err.message || "Failed to update order status");
        } finally {
            setUpdating(false);
        }
    };

    if (status === 'loading' || loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="animate-spin h-10 w-10 text-green-600"/>
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                <AlertTriangle className="h-16 w-16 text-red-500 mb-4"/>
                <h3 className="text-xl font-bold text-gray-800">Oops! Something went wrong</h3>
                <p className="text-gray-500 mt-2">{error}</p>
                <Button onClick={() => router.back()} className="mt-6" variant="outline">Go Back</Button>
            </div>
        );
    }
    
    if (!order) return null;

    const formattedOrderId = `#ORD-${order._id.slice(-6).toUpperCase()}`;
    const orderDate = new Date(order.createdAt).toLocaleString('en-US', {
        dateStyle: 'medium', timeStyle: 'short'
    });

    return (
        <div className="pb-10 print:pb-0 print:bg-white">
            {/* ======================================= */}
            {/* SCREEN UI (Hidden during Print) */}
            {/* ======================================= */}
            <div className="print:hidden flex flex-col gap-6 max-w-7xl mx-auto">
                
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => router.back()} className="bg-gray-50 hover:bg-gray-100">
                            <ArrowLeft size={18}/>
                        </Button>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold text-gray-900">{formattedOrderId}</h1>
                                {getStatusBadge(order.status)}
                            </div>
                            <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
                                <Calendar size={14}/> {orderDate}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3 w-full sm:w-auto">
                        <Button variant="outline" className="w-full sm:w-auto" onClick={() => window.print()}>
                            <Printer size={16} className="mr-2"/> Print Invoice
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Left Column - Main Details */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* Order Items Table */}
                        <Card className="shadow-sm border-gray-100">
                            <CardHeader className="border-b border-gray-50 bg-gray-50/50 pb-4">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Package size={18} className="text-gray-500"/> Order Items
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader className="bg-gray-50/50">
                                        <TableRow>
                                            <TableHead className="pl-6">Product</TableHead>
                                            <TableHead className="text-center">Price</TableHead>
                                            <TableHead className="text-center">Qty</TableHead>
                                            <TableHead className="text-right pr-6">Total</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {order.items.map((item: any, idx: number) => (
                                            <TableRow key={idx}>
                                                <TableCell className="pl-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-12 w-12 rounded-md border bg-gray-50 overflow-hidden relative flex-shrink-0">
                                                            {(item.image || item.product?.imageUrl) && (
                                                                <Image 
                                                                    src={item.image || item.product?.imageUrl} 
                                                                    alt={item.name} 
                                                                    fill 
                                                                    className="object-cover"
                                                                />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900 line-clamp-1">{item.name}</p>
                                                            {item.category && <p className="text-xs text-gray-500 capitalize">{item.category}</p>}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center text-gray-600">৳{item.price}</TableCell>
                                                <TableCell className="text-center font-medium">x{item.quantity}</TableCell>
                                                <TableCell className="text-right pr-6 font-semibold text-gray-900">
                                                    ৳{(item.price * item.quantity).toLocaleString()}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>

                                {/* Totals Section */}
                                <div className="border-t border-gray-100 p-6 bg-gray-50/30">
                                    <div className="w-full md:w-1/2 ml-auto space-y-3">
                                        <div className="flex justify-between text-gray-600">
                                            <span>Subtotal</span>
                                            <span className="font-medium">৳{(order.totalAmount - (order.shippingCost || 0)).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between text-gray-600">
                                            <span>Shipping Fee</span>
                                            <span className="font-medium">৳{order.shippingCost || 0}</span>
                                        </div>
                                        <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                                            <span className="text-lg font-semibold text-gray-900">Grand Total</span>
                                            <span className="text-xl font-bold text-green-700">৳{order.totalAmount.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Customer Notes */}
                        {order.notes && (
                            <Card className="bg-amber-50/50 border-amber-100 shadow-sm">
                                <CardContent className="p-4 flex gap-3">
                                    <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={20}/>
                                    <div>
                                        <h4 className="font-semibold text-amber-800 text-sm mb-1">Customer Note</h4>
                                        <p className="text-amber-700 text-sm italic">"{order.notes}"</p>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Right Column - Sidebar Widgets */}
                    <div className="space-y-6">
                        
                        {/* Status Update Widget */}
                        <Card className="shadow-sm border-gray-100">
                            <CardHeader className="bg-gray-50/50 border-b border-gray-50 pb-4">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <CheckCircle2 size={18} className="text-gray-500"/> Update Order Status
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-5 flex flex-col gap-3">
                                {order.status === 'Pending' && <Button onClick={() => handleUpdateStatus('Processing')} disabled={updating} className="w-full bg-blue-600 hover:bg-blue-700">Mark as Processing</Button>}
                                {order.status === 'Processing' && <Button onClick={() => handleUpdateStatus('Shipped')} disabled={updating} className="w-full bg-purple-600 hover:bg-purple-700">Mark as Shipped</Button>}
                                {order.status === 'Shipped' && <Button onClick={() => handleUpdateStatus('Delivered')} disabled={updating} className="w-full bg-emerald-600 hover:bg-emerald-700">Mark as Delivered</Button>}
                                
                                {order.status === 'Delivered' && (
                                    <div className="bg-green-50 p-3 rounded-lg text-green-700 text-sm text-center font-medium border border-green-100">
                                        This order is fully delivered.
                                    </div>
                                )}
                                
                                {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                                    <Button variant="outline" className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 mt-2" onClick={() => handleUpdateStatus('Cancelled')} disabled={updating}>
                                        Cancel Order
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        {/* Customer Info */}
                        <Card className="shadow-sm border-gray-100">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <User size={18} className="text-gray-500"/> Customer Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm space-y-4">
                                <div>
                                    <p className="font-semibold text-gray-900 text-base">{order.customerInfo?.name}</p>
                                </div>
                                <div className="space-y-2 text-gray-600">
                                    <p className="flex items-center gap-2"><Mail size={14} className="text-gray-400"/> {order.customerInfo?.email}</p>
                                    <p className="flex items-center gap-2"><Phone size={14} className="text-gray-400"/> {order.customerInfo?.phone}</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Shipping Info */}
                        <Card className="shadow-sm border-gray-100">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <MapPin size={18} className="text-gray-500"/> Delivery Address
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-gray-600 space-y-1">
                                <p className="text-gray-900 font-medium mb-1">{order.customerInfo?.name}</p>
                                <p>{order.customerInfo?.address}</p>
                                <p>{order.customerInfo?.city} {order.customerInfo?.zip ? `- ${order.customerInfo.zip}` : ''}</p>
                            </CardContent>
                        </Card>

                        {/* Payment Info */}
                        <Card className="shadow-sm border-gray-100">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <CreditCard size={18} className="text-gray-500"/> Payment Info
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm space-y-3">
                                <div className="flex justify-between items-center py-1 border-b border-gray-50">
                                    <span className="text-gray-500">Method</span> 
                                    <span className="font-bold text-gray-900 capitalize">{order.paymentMethod}</span>
                                </div>
                                <div className="flex justify-between items-center py-1">
                                    <span className="text-gray-500">Status</span> 
                                    <Badge variant={order.paymentStatus === 'Paid' ? 'default' : 'secondary'} className={order.paymentStatus === 'Paid' ? 'bg-green-600' : ''}>
                                        {order.paymentStatus || 'Pending'}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* ======================================= */}
            {/* PRINT INVOICE UI (Only visible when printing) */}
            {/* ======================================= */}
            <div className="hidden print:block bg-white text-black w-full">
                
                {/* এই স্টাইলটি ব্রাউজারের ডিফল্ট URL এবং Date প্রিন্ট হওয়া বন্ধ করবে এবং মার্জিন ঠিক রাখবে */}
                <style type="text" media="print">
                    {`
                    @page { size: auto;  margin: 10mm; }
                    body { margin: 0; }
                    `}
                </style>

                {/* Invoice Header */}
                <div className="flex justify-between items-start border-b-2 border-gray-800 pb-6 mb-8 mt-4">
                    <div>
                        <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">INVOICE</h2>
                        <p className="text-gray-500 mt-1 font-medium">{formattedOrderId}</p>
                    </div>
                    <div className="text-right">
                        <h3 className="text-xl font-bold text-green-700">Rihlaal Braka Organic</h3>
                        <p className="text-sm text-gray-600 mt-1">123 Organic Firm Road, Dhaka, Bangladesh</p>
                        <p className="text-sm text-gray-600">Phone: +880 1234 567890</p>
                        <p className="text-sm text-gray-600">Email: support@rihlaalbraka.com</p>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-10 mb-10">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Billed To / Shipped To:</p>
                        <h4 className="text-base font-bold text-gray-900">{order.customerInfo?.name}</h4>
                        <p className="text-sm text-gray-700 leading-relaxed mt-1">{order.customerInfo?.address}</p>
                        <p className="text-sm text-gray-700 leading-relaxed">{order.customerInfo?.city} {order.customerInfo?.zip ? `- ${order.customerInfo.zip}` : ''}</p>
                        <p className="text-sm text-gray-700 leading-relaxed mt-1">Phone: {order.customerInfo?.phone}</p>
                        <p className="text-sm text-gray-700 leading-relaxed">Email: {order.customerInfo?.email}</p>
                    </div>
                    <div className="text-right">
                        <div className="mb-4">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Order Date:</p>
                            <p className="text-sm font-semibold text-gray-900">{orderDate}</p>
                        </div>
                        <div className="mb-4">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Payment Method:</p>
                            <p className="text-sm font-semibold text-gray-900 capitalize">{order.paymentMethod}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Payment Status:</p>
                            <p className="text-sm font-semibold text-gray-900 uppercase">{order.paymentStatus || 'Pending'}</p>
                        </div>
                    </div>
                </div>

                {/* Items Table for Print */}
                <table className="w-full mb-8 text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-100 text-gray-800">
                            <th className="py-3 px-4 font-bold text-sm border-b border-gray-300 w-1/2">Product Description</th>
                            <th className="py-3 px-4 font-bold text-sm border-b border-gray-300 text-center">Unit Price</th>
                            <th className="py-3 px-4 font-bold text-sm border-b border-gray-300 text-center">Qty</th>
                            <th className="py-3 px-4 font-bold text-sm border-b border-gray-300 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.items.map((item: any, idx: number) => (
                            <tr key={idx} className="border-b border-gray-200">
                                <td className="py-3 px-4 text-sm text-gray-800">
                                    <span className="font-semibold">{item.name}</span>
                                    {item.category && <span className="block text-xs text-gray-500 mt-0.5">{item.category}</span>}
                                </td>
                                <td className="py-3 px-4 text-sm text-gray-800 text-center">৳{item.price}</td>
                                <td className="py-3 px-4 text-sm text-gray-800 text-center">{item.quantity}</td>
                                <td className="py-3 px-4 text-sm font-semibold text-gray-900 text-right">৳{(item.price * item.quantity).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Totals for Print */}
                <div className="flex justify-end">
                    <div className="w-1/2">
                        <div className="flex justify-between py-2 border-b border-gray-200 text-sm">
                            <span className="text-gray-600 font-medium">Subtotal:</span>
                            <span className="text-gray-900 font-semibold">৳{(order.totalAmount - (order.shippingCost || 0)).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-200 text-sm">
                            <span className="text-gray-600 font-medium">Shipping Cost:</span>
                            <span className="text-gray-900 font-semibold">৳{order.shippingCost || 0}</span>
                        </div>
                        <div className="flex justify-between py-3 border-b-2 border-gray-800">
                            <span className="text-base font-bold text-gray-900 uppercase">Grand Total:</span>
                            <span className="text-lg font-black text-gray-900">৳{order.totalAmount.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* Print Footer */}
                <div className="mt-16 text-center text-gray-500 text-sm border-t border-gray-200 pt-6">
                    <p className="font-semibold text-gray-800 mb-1">Thank you for your business!</p>
                    <p>If you have any questions concerning this invoice, contact our support team.</p>
                </div>
            </div>
        </div>
    );
}