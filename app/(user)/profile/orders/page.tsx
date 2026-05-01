// app/(user)/profile/orders/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package, ShoppingBag, ChevronRight, Loader2, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/app/lib/utils';

interface OrderItem {
  product: { _id: string; name: string; imageUrl: string; price: number };
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentMethod: string;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  Pending:    { label: 'Pending',    className: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  Processing: { label: 'Processing', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  Shipped:    { label: 'Shipped',    className: 'bg-purple-50 text-purple-700 border-purple-200' },
  Delivered:  { label: 'Delivered',  className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Cancelled:  { label: 'Cancelled',  className: 'bg-red-50 text-red-600 border-red-200' },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/users/orders')
      .then((r) => r.json())
      .then((json) => { if (json.success) setOrders(json.data); })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-zinc-400" size={28} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 pb-5 border-b border-zinc-100">
        <h2 className="text-lg font-bold text-zinc-900">My Orders</h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          {orders.length > 0 ? `${orders.length} orders placed` : 'Track your purchases'}
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="h-20 w-20 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <ShoppingBag size={34} className="text-zinc-300" />
          </div>
          <p className="text-zinc-500 font-medium mb-1">No orders yet</p>
          <p className="text-xs text-zinc-400 mb-6">Your order history will appear here</p>
          <Button asChild className="bg-zinc-900 hover:bg-zinc-800 text-white text-xs gap-2">
            <Link href="/products">
              <Package size={14} />
              Start Shopping
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const cfg = statusConfig[order.status] ?? { label: order.status, className: '' };
            return (
              <Link
                key={order._id}
                href={`/profile/orders/${order._id}`}
                className="block border border-zinc-100 rounded-xl p-5 hover:border-zinc-300 hover:shadow-sm transition-all duration-200 group"
              >
                <div className="flex items-center justify-between gap-4">
                  {/* Left: order info */}
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Product thumbnails */}
                    <div className="flex -space-x-2 flex-shrink-0">
                      {order.items.slice(0, 3).map((item, i) => (
                        <div
                          key={i}
                          className="relative h-11 w-11 rounded-lg border-2 border-white bg-zinc-100 overflow-hidden shadow-sm"
                        >
                          {item.product?.imageUrl && (
                            <Image
                              src={item.product.imageUrl}
                              alt={item.product.name}
                              fill
                              className="object-cover"
                              sizes="44px"
                            />
                          )}
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <div className="relative h-11 w-11 rounded-lg border-2 border-white bg-zinc-100 flex items-center justify-center text-[11px] font-semibold text-zinc-500">
                          +{order.items.length - 3}
                        </div>
                      )}
                    </div>

                    {/* Order meta */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-zinc-800 text-sm">
                          #ORD-{order._id.slice(-6).toUpperCase()}
                        </span>
                        <Badge className={cn('text-[10px] border px-2 py-0', cfg.className)}>
                          {cfg.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-zinc-400">
                        <span className="flex items-center gap-1">
                          <Clock size={10} />
                          {new Date(order.createdAt).toLocaleDateString('en-BD', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </span>
                        <span>{order.items.length} item{order.items.length > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: amount & arrow */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="font-bold text-zinc-900 text-sm">
                      ৳{order.totalAmount.toLocaleString()}
                    </span>
                    <ChevronRight
                      size={16}
                      className="text-zinc-300 group-hover:text-zinc-600 transition-colors"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}