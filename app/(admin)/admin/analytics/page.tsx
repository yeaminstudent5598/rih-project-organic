// app/(admin)/admin/analytics/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, Package, Users, DollarSign, Loader2, CheckCircle } from 'lucide-react';
import { useSession } from 'next-auth/react';

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string | number;
}

const CustomAreaTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-1 gap-1">
          <div className="flex flex-col">
            <span className="text-[0.70rem] uppercase text-muted-foreground">Month</span>
            <span className="font-bold">{label}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[0.70rem] uppercase text-muted-foreground">Revenue</span>
            <span className="font-bold text-emerald-600">
              ৳ {payload[0]?.value?.toLocaleString('en-IN') ?? 0}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const CustomBarTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
         <p className="font-semibold text-sm mb-1">{label}</p>
         <p className="text-xs text-emerald-700 font-bold">Sold: {payload[0]?.value ?? 0} units</p>
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 🟢 Fetch Analytics Data from API
  useEffect(() => {
    const fetchAnalytics = async () => {
      const token = (session as any)?.accessToken;
      if (!token) return;

      try {
        const res = await fetch('/api/v1/analytics', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const json = await res.json();
        
        if (json.success) {
          setData(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (session) fetchAnalytics();
  }, [session]);

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-800 mb-4" />
        <p className="text-sm font-medium text-zinc-500">Loading Analytics...</p>
      </div>
    );
  }

  if (!data) return <p className="text-center mt-10 text-red-500">Failed to load analytics data.</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
           <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 tracking-tight">Sales & Product Analytics</h2>
           <p className="text-sm text-zinc-500 mt-1">Monitor your store's performance and top-selling items.</p>
        </div>
        <Select defaultValue="last6months">
            <SelectTrigger className="w-full sm:w-[180px] bg-white">
                <SelectValue placeholder="Select Time Range" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="last6months">Last 6 Months</SelectItem>
                <SelectItem value="alltime" disabled>All Time (Pro)</SelectItem>
            </SelectContent>
        </Select>
      </div>

       {/* ===== Key Metrics Section ===== */}
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="border-none shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">Total Completed</CardTitle>
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-zinc-900">{data.keyMetrics.totalDeliveredOrders} Orders</div>
                    <p className="text-xs text-zinc-500 mt-1">Successfully delivered to customers</p>
                </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">Avg. Order Value</CardTitle>
                    <DollarSign className="h-4 w-4 text-amber-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-zinc-900">৳ {data.keyMetrics.avgOrderValue.toFixed(2)}</div>
                    <p className="text-xs text-zinc-500 mt-1">Average revenue per order</p>
                </CardContent>
            </Card>

             <Card className="border-none shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">New Customers</CardTitle>
                    <Users className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-zinc-900">+{data.keyMetrics.newCustomers}</div>
                    <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
                        <TrendingUp className="h-3 w-3 mr-1"/> Joined in last 30 days
                    </p>
                </CardContent>
            </Card>
       </div>

      {/* ===== Charts Section ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* --- Revenue Area Chart --- */}
        <Card className="col-span-1 lg:col-span-3 border-none shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-zinc-800">
                 <TrendingUp className="h-5 w-5 text-emerald-600"/> Revenue Overview
            </CardTitle>
            <CardDescription>Sales performance trend over the last 6 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data.salesData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                 <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                    </linearGradient>
                 </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false}/>
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <YAxis unit="৳" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} width={50}/>
                <Tooltip content={<CustomAreaTooltip />} cursor={{ fill: '#f4f4f5' }}/>
                <Area type="monotone" dataKey="revenue" stroke="#059669" fill="url(#colorRevenue)" strokeWidth={2} activeDot={{ r: 5, strokeWidth: 1, fill: '#ffffff', stroke: '#059669' }} dot={{ r: 3, fill: '#059669', strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* --- Top Product Bar Chart --- */}
        <Card className="col-span-1 lg:col-span-2 border-none shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-zinc-800">
                 <Package className="h-5 w-5 text-amber-500"/> Top Selling Products
            </CardTitle>
            <CardDescription>Most popular items by quantity sold.</CardDescription>
          </CardHeader>
          <CardContent>
            {data.topProductsData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.topProductsData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" horizontal={false}/>
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#3f3f46', width: 80 }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip content={<CustomBarTooltip />} cursor={{ fill: '#f4f4f5' }}/>
                  <Bar dataKey="sold" fill="#10b981" background={{ fill: '#f4f4f5', radius: 4 }} radius={[0, 4, 4, 0]} barSize={15} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-sm text-zinc-400 italic">No sales data available yet.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}