// app/(admin)/admin/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { DollarSign, Package, ShoppingCart, Users, Activity, ListOrdered, TrendingUp, AlertTriangle, ArrowRight, Eye, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { useSession } from 'next-auth/react';

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string | number;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-1 gap-1">
          <span className="text-[0.70rem] uppercase text-muted-foreground">{label}</span>
          <span className="font-bold text-emerald-600">
            ৳ {payload[0]?.value?.toLocaleString('en-IN') ?? 0}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'Delivered': return <Badge className="bg-emerald-100 text-emerald-700">{status}</Badge>;
    case 'Processing': return <Badge className="bg-blue-100 text-blue-700">{status}</Badge>;
    case 'Shipped': return <Badge className="bg-purple-100 text-purple-700">{status}</Badge>;
    case 'Pending': return <Badge className="bg-amber-100 text-amber-700">{status}</Badge>;
    case 'Cancelled': return <Badge variant="destructive">{status}</Badge>;
    default: return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 🟢 Fetch Dynamic Dashboard Data
  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = (session as any)?.accessToken;
      if (!token) return;

      try {
        const res = await fetch('/api/v1/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const json = await res.json();
        
        if (json.success) {
          setData(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (session) fetchDashboardData();
  }, [session]);

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-800 mb-4" />
        <p className="text-sm font-medium text-zinc-500">Loading Dashboard...</p>
      </div>
    );
  }

  if (!data) return <p className="text-center mt-10">Failed to load data.</p>;

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-3xl font-bold text-zinc-900">Dashboard</h2>

      {/* ===== Stat Cards ===== */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Total Revenue</CardTitle>
            <div className="p-2 bg-emerald-50 rounded-md">
              <DollarSign className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-900">৳ {data.stats.revenue.toLocaleString('en-IN')}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Total Orders</CardTitle>
            <div className="p-2 bg-blue-50 rounded-md">
              <ShoppingCart className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-900">{data.stats.orders}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Total Products</CardTitle>
             <div className="p-2 bg-amber-50 rounded-md">
                <Package className="h-4 w-4 text-amber-600" />
             </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-900">{data.stats.products}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Total Customers</CardTitle>
            <div className="p-2 bg-purple-50 rounded-md">
              <Users className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-900">{data.stats.customers}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        <div className="lg:col-span-2 space-y-6">
          {/* Sales Chart */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-zinc-800">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
                Sales Overview (Last 7 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={data.salesData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#065f46" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#065f46" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false}/>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                  <YAxis unit="৳" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f4f4f5' }} />
                  <Area type="monotone" dataKey="Revenue (৳)" stroke="#065f46" fill="url(#colorRevenue)" strokeWidth={2} activeDot={{ r: 5, strokeWidth: 1, fill: '#ffffff', stroke: '#065f46' }} dot={{ r: 3, fill: '#065f46', strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          {/* Recent Orders */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-zinc-800">
                <ListOrdered className="h-5 w-5 text-blue-600" />
                Recent Orders
              </CardTitle>
              <CardDescription>The last 4 orders placed.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-zinc-50">
                  <TableRow>
                    <TableHead className="w-[120px]">Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="w-[50px] text-right pr-4">View</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recentOrders.length > 0 ? data.recentOrders.map((order: any) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium text-xs text-zinc-500">{order.id.slice(-6).toUpperCase()}</TableCell>
                      <TableCell className="font-medium">{order.customer}</TableCell>
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                      <TableCell className="text-right font-semibold">৳ {order.total.toFixed(2)}</TableCell>
                      <TableCell className="text-right pr-4">
                        <Button variant="ghost" size="icon" asChild className="h-8 w-8 hover:bg-zinc-100 text-zinc-500">
                          <Link href={`/admin/orders/${order.id}`} title="View Order">
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow><TableCell colSpan={5} className="text-center py-6 text-zinc-400">No orders yet.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="justify-center border-t border-zinc-100 p-4">
               <Button asChild variant="outline" size="sm" className="text-xs uppercase tracking-widest font-bold">
                  <Link href="/admin/orders">View All Orders <ArrowRight className="h-3 w-3 ml-2" /></Link>
               </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader><CardTitle className="text-zinc-800">Quick Actions</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button asChild className="w-full bg-emerald-800 hover:bg-emerald-900 justify-start shadow-md">
                <Link href="/admin/products/add"><Package className="mr-3 h-4 w-4"/> Add New Product</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start border-zinc-200">
                <Link href="/admin/customers"><Users className="mr-3 h-4 w-4"/> Manage Customers</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
                Low Stock Items
              </CardTitle>
              <CardDescription>Products with less than 10 units left.</CardDescription>
            </CardHeader>
            <CardContent>
              {data.lowStockProducts.length > 0 ? (
                <ul className="space-y-4">
                  {data.lowStockProducts.map((product: any) => (
                    <li key={product._id} className="flex items-center justify-between text-sm border-b border-zinc-50 pb-2">
                      <div className="flex flex-col">
                        <Link href={`/admin/products/${product._id}`} className="font-semibold text-zinc-800 hover:text-emerald-700 transition-colors">
                          {product.name}
                        </Link>
                        {product.stock === 0 ? (
                            <span className="text-[10px] uppercase tracking-widest text-rose-600 font-bold mt-1">Out of Stock</span>
                        ) : (
                            <span className="text-[10px] uppercase tracking-widest text-amber-600 font-bold mt-1">Only {product.stock} Left</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-zinc-500 italic">Inventory looks good! No low stock items.</p>
              )}
            </CardContent>
             <CardFooter className="border-t border-zinc-100 pt-4">
                 <Button asChild variant="ghost" size="sm" className="w-full text-center text-xs uppercase tracking-widest font-bold text-zinc-500">
                    <Link href="/admin/products">Manage Inventory</Link>
                 </Button>
             </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}