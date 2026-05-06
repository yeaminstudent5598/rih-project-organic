// components/admin/products/ProductListClient.tsx
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { useSession } from 'next-auth/react'; // 🟢 NextAuth থেকে সেশন ইমপোর্ট করা হলো
import {
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Search,
  Loader2,
  AlertTriangle,
  ImageIcon,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import useSWR from 'swr';
import { IProduct } from '@/modules/product/product.interface';
import { fetcher } from '@/app/lib/fetcher';
import { toast } from 'sonner';

// Response type
interface ApiResponse {
  success: boolean;
  message: string;
  data: IProduct[];
  meta: { total: number; page: number; limit: number };
}

// Status badge helper
const getStatusBadge = (status: IProduct['status']) => {
  switch (status) {
    case 'Active':
      return <Badge className="bg-green-100 text-green-700 border-green-200">{status}</Badge>;
    case 'Draft':
      return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">{status}</Badge>;
    case 'Out of Stock':
      return <Badge variant="destructive">{status}</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

export default function ProductListClient() {
  const { data: session } = useSession(); // 🟢 সেশন থেকে ডাটা নেওয়া হচ্ছে
  const token = (session as any)?.accessToken; // 🟢 সেশন থেকে অ্যাক্সেস টোকেন নেওয়া হচ্ছে

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  const apiUrl = `/api/products?page=${page}&limit=10&searchTerm=${searchTerm}`;

  // SWR Fetching
  const { data: apiResponse, error, isLoading, mutate: revalidateProducts } = useSWR<ApiResponse>(
    apiUrl,
    (url) => fetcher(url, token), // টোকেন পাঠানো হচ্ছে
    { revalidateOnFocus: false }
  );

  const products = apiResponse?.data || [];
  const meta = apiResponse?.meta;

  // Delete Handler
  const handleDelete = async (productId: string) => {
    if (!token) {
      toast.error('Error: Authentication failed. Please log in again.');
      return;
    }

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${token}` // 🟢 সঠিক টোকেন পাঠানো হচ্ছে
        },
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Failed to delete product');

      toast.success('Product deleted successfully.');
      revalidateProducts(); // লিস্ট রিফ্রেশ হবে
    } catch (err: any) {
      console.error('Delete Error:', err);
      toast.error(`❌ ${err.message}`);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h2 className="text-3xl font-bold text-gray-900">Manage Products</h2>
        <Button asChild className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto">
          <Link href="/admin/products/add">
            <Plus size={20} className="mr-2" /> Add New Product
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product List</CardTitle>
          <CardDescription>View, edit, or delete products.</CardDescription>
          <div className="pt-2">
            <div className="relative max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products by name..."
                className="pl-8 rounded-none border-zinc-200 focus-visible:ring-emerald-800"
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="border border-zinc-200 rounded-sm overflow-x-auto">
            <Table>
              <TableHeader className="bg-zinc-50">
                <TableRow>
                  <TableHead className="w-[80px]">Image</TableHead>
                  <TableHead className="w-[30%]">Product Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Stock</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-center w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin text-emerald-800" />
                    </TableCell>
                  </TableRow>
                )}

                {error && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-red-600">
                      <AlertTriangle className="mx-auto h-6 w-6 mb-2" />
                      Failed to load products.
                      <br />
                      <span className="text-xs text-muted-foreground">{error.message}</span>
                    </TableCell>
                  </TableRow>
                )}

                {!isLoading && !error && products.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No products found.{' '}
                      <Link href="/admin/products/add" className="text-emerald-600 hover:underline">
                        Add one now!
                      </Link>
                    </TableCell>
                  </TableRow>
                )}

                {!isLoading && !error && products.map((product) => (
                    <TableRow key={product._id}>
                      <TableCell>
                        <div className="relative h-12 w-12 rounded-sm overflow-hidden border bg-zinc-50">
                          {product.imageUrl ? (
                            <Image
                              src={product.imageUrl}
                              alt={product.name}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-zinc-300">
                              <ImageIcon className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="font-medium text-zinc-800">{product.name}</TableCell>
                      <TableCell>{getStatusBadge(product.status)}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {product.stock <= 0 ? (
                          <span className="text-rose-500 font-bold text-xs uppercase tracking-widest">Out of Stock</span>
                        ) : (
                          `${product.stock} units`
                        )}
                      </TableCell>
                      <TableCell className="text-right font-bold text-zinc-900">
                        ৳ {product.price ? product.price.toFixed(2) : '0.00'}
                      </TableCell>
                      <TableCell className="text-center">
                        <AlertDialog>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-zinc-100">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-none">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem asChild className="cursor-pointer">
                                <Link href={`/admin/products/edit/${product._id}`}>
                                  <Edit className="mr-2 h-4 w-4" /> Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-rose-500 focus:bg-rose-50 focus:text-rose-700 cursor-pointer">
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          <AlertDialogContent className="rounded-none">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete "{product.name}". You cannot undo this action.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-none">Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(product._id as string)}
                                className="bg-rose-600 hover:bg-rose-700 text-white rounded-none"
                              >
                                Yes, delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-end space-x-2 py-4">
            <Button
              variant="outline"
              size="sm"
              className="rounded-none"
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={isLoading || page === 1}
            >
              Previous
            </Button>
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500 px-2">
              Page {meta?.page || 1} of {meta ? Math.ceil(meta.total / meta.limit) : 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="rounded-none"
              onClick={() => setPage((p) => p + 1)}
              disabled={isLoading || !meta || meta.page * meta.limit >= meta.total}
            >
              Next
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}