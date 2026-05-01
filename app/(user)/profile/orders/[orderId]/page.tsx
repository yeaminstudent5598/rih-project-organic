// app/(user)/profile/orders/[orderId]/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft, Package, MapPin, CreditCard, Clock, CheckCircle2, 
  Circle, Truck, Loader2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/app/lib/utils';

interface OrderItem {
  product: { _id: string; name: string; imageUrl: string; price: number; category: string };
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
  shippingCost: number; // ✅ shippingCharge এর বদলে shippingCost
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentMethod: string;
  customerInfo: { name: string; phone: string; address: string; city: string; zip?: string }; // ✅ shippingAddress এর বদলে customerInfo
  createdAt: string;
  updatedAt: string;
}

const statusSteps = ['Pending', 'Processing', 'Shipped', 'Delivered'];

const statusConfig: Record<string, { label: string; className: string }> = {
  Pending:    { label: 'Pending',    className: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  Processing: { label: 'Processing', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  Shipped:    { label: 'Shipped',    className: 'bg-purple-50 text-purple-700 border-purple-200' },
  Delivered:  { label: 'Delivered',  className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Cancelled:  { label: 'Cancelled',  className: 'bg-red-50 text-red-600 border-red-200' },
};

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/v1/users/orders/${orderId}`)
      .then((r) => r.json())
      .then((json) => { 
        if (json.success) setOrder(json.data); 
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [orderId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-zinc-400" size={28} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <p className="text-zinc-500 mb-4">Order not found</p>
        <Button variant="outline" size="sm" onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const cfg = statusConfig[order.status] ?? { label: order.status, className: '' };
  const currentStep = order.status === 'Cancelled' ? -1 : statusSteps.indexOf(order.status);
  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-8 pb-5 border-b border-zinc-100">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-lg border border-zinc-200 text-zinc-500 hover:border-zinc-400 hover:text-zinc-800 transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg font-bold text-zinc-900">
              #ORD-{order._id.slice(-6).toUpperCase()}
            </h2>
            <Badge className={cn('text-[10px] border px-2 py-0', cfg.className)}>
              {cfg.label}
            </Badge>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1">
            <Clock size={10} />
            {new Date(order.createdAt).toLocaleDateString('en-BD', {
              day: 'numeric', month: 'long', year: 'numeric',
              hour: '2-digit', minute: '2-digit'
            })}
          </p>
        </div>
      </div>

      {/* Order Tracking */}
      {order.status !== 'Cancelled' && (
        <div className="mb-8 p-5 bg-zinc-50 rounded-xl border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-5">
            Order Progress
          </p>
          <div className="flex items-center">
            {statusSteps.map((step, idx) => {
              const done    = idx < currentStep;
              const active  = idx === currentStep;
              return (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={cn(
                      'h-8 w-8 rounded-full flex items-center justify-center border-2 transition-colors',
                      done   ? 'bg-zinc-900 border-zinc-900 text-white'
                             : active ? 'border-amber-500 bg-amber-50 text-amber-600'
                             : 'border-zinc-200 bg-white text-zinc-300'
                    )}>
                      {done ? <CheckCircle2 size={16} fill="currentColor" strokeWidth={0} />
                            : active ? <Truck size={14} strokeWidth={2} />
                            : <Circle size={14} strokeWidth={1.5} />}
                    </div>
                    <span className={cn(
                      'text-[10px] font-medium whitespace-nowrap',
                      done || active ? 'text-zinc-700' : 'text-zinc-300'
                    )}>
                      {step}
                    </span>
                  </div>
                  {idx < statusSteps.length - 1 && (
                    <div className={cn(
                      'flex-1 h-0.5 mx-1 -mt-5',
                      idx < currentStep ? 'bg-zinc-900' : 'bg-zinc-200'
                    )} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {/* Shipping Address - ✅ customerInfo ব্যবহার করা হলো */}
        <div className="p-5 border border-zinc-100 rounded-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-3 flex items-center gap-1.5">
            <MapPin size={11} /> Shipping Address
          </p>
          <p className="font-semibold text-zinc-800 text-sm">{order.customerInfo?.name}</p>
          <p className="text-xs text-zinc-500 mt-1">{order.customerInfo?.address}</p>
          <p className="text-xs text-zinc-500">{order.customerInfo?.city} {order.customerInfo?.zip ? `- ${order.customerInfo.zip}` : ''}</p>
          <p className="text-xs text-zinc-500 mt-0.5">{order.customerInfo?.phone}</p>
        </div>

        {/* Payment */}
        <div className="p-5 border border-zinc-100 rounded-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-3 flex items-center gap-1.5">
            <CreditCard size={11} /> Payment
          </p>
          <p className="font-semibold text-zinc-800 text-sm capitalize">{order.paymentMethod}</p>
          <div className="mt-3 space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-500">
              <span>Subtotal</span>
              <span>৳{subtotal.toLocaleString()}</span>
            </div>
            {/* ✅ shippingCost ব্যবহার করা হলো */}
            <div className="flex justify-between text-xs text-zinc-500">
              <span>Shipping</span>
              <span>৳{(order.shippingCost ?? 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-zinc-900 border-t border-zinc-100 pt-2 mt-1">
              <span>Total</span>
              <span>৳{order.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="border border-zinc-100 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-zinc-50 border-b border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
            <Package size={11} /> Order Items ({order.items.length})
          </p>
        </div>
        <ul className="divide-y divide-zinc-50">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex items-center gap-4 px-5 py-4">
              <Link href={`/products/${item.product?._id}`} className="relative h-14 w-14 rounded-lg overflow-hidden bg-zinc-100 flex-shrink-0 border border-zinc-100 hover:opacity-80 transition-opacity">
                {item.product?.imageUrl && (
                  <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover" sizes="56px" />
                )}
              </Link>
              <div className="flex-grow min-w-0">
                <Link href={`/products/${item.product?._id}`} className="text-sm font-semibold text-zinc-800 truncate hover:text-zinc-600 block">
                  {item.product?.name}
                </Link>
                <p className="text-xs text-zinc-400 mt-0.5 capitalize">{item.product?.category}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-zinc-900">৳{(item.price * item.quantity).toLocaleString()}</p>
                <p className="text-xs text-zinc-400 mt-0.5">৳{item.price} × {item.quantity}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}