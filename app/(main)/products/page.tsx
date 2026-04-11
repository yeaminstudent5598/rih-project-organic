// app/(main)/products/page.tsx
'use client'; 

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSWR from 'swr';
import { fetcher } from '@/app/lib/fetcher';

// UI Components
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

// Icons & Card
import { ListFilter, LayoutGrid, X, Loader2 } from 'lucide-react'; 
import { ProductCard } from '@/app/components/shared/ProductCard';

// Grid Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

export default function ProductsPage() {
  // 🟢 States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 10000]); // Max price 10k ধরা হয়েছে
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('default');

  // 🟢 Fetch Data from API
  const { data: catRes, isLoading: isCatLoading } = useSWR('/api/categories', fetcher);
  const categories = catRes?.data || [];

  const { data: prodRes, isLoading: isProdLoading } = useSWR('/api/products?status=Active', fetcher);
  const allProducts = prodRes?.data || [];

  // 🟢 Dynamic Filtering & Sorting Logic
  const filteredProducts = useMemo(() => {
    if (!allProducts.length) return [];
    
    let result = [...allProducts];

    // 1. Filter by Category
    if (selectedCategories.length > 0) {
      result = result.filter(p => selectedCategories.includes(p.category));
    }

    // 2. Filter by Price
    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // 3. Sort Logic
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'latest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [allProducts, selectedCategories, priceRange, sortBy]);

  // 🟢 Handle Category Checkbox Change
  const handleCategoryChange = (categoryName: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedCategories(prev => [...prev, categoryName]);
    } else {
      setSelectedCategories(prev => prev.filter(c => c !== categoryName));
    }
  };

  // --- FilterSidebar Component (Internal to maintain state access) ---
  const FilterSidebar = () => (
    <div className="space-y-8">
      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-900 mb-5">Categories</h3>
        {isCatLoading ? (
          <div className="flex items-center text-zinc-500 text-sm"><Loader2 className="animate-spin mr-2 h-4 w-4"/> Loading...</div>
        ) : (
          <div className="space-y-4 max-h-64 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-200">
            {categories.map((category: any) => (
              <div key={category._id} className="flex items-center space-x-3 group">
                <Checkbox 
                  id={category.name} 
                  checked={selectedCategories.includes(category.name)}
                  onCheckedChange={(checked) => handleCategoryChange(category.name, checked as boolean)}
                  className="border-zinc-300 data-[state=checked]:bg-emerald-800 data-[state=checked]:border-emerald-800"
                />
                <label
                  htmlFor={category.name}
                  className="text-sm font-light text-zinc-600 group-hover:text-emerald-800 transition-colors cursor-pointer leading-none"
                >
                  {category.name}
                </label>
              </div>
            ))}
          </div>
        )}
      </div>

      <Separator className="bg-zinc-100" />

      {/* Price Range Filter */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-900 mb-5">Price Range</h3>
        <Slider
          defaultValue={[0, 10000]}
          value={priceRange}
          max={10000}
          step={50}
          onValueChange={setPriceRange}
          className="my-6"
        />
        <div className="flex justify-between items-center text-sm text-zinc-500 font-medium">
          <div className="bg-zinc-50 border border-zinc-200 px-3 py-1.5 rounded-sm">৳ {priceRange[0]}</div>
          <span>-</span>
          <div className="bg-zinc-50 border border-zinc-200 px-3 py-1.5 rounded-sm">৳ {priceRange[1]}</div>
        </div>
      </div>

      <Separator className="bg-zinc-100" />

      {/* Reset Button */}
      <Button 
        variant="ghost" 
        className="w-full text-xs uppercase tracking-widest font-bold text-zinc-500 hover:text-rose-600 hover:bg-rose-50 rounded-none transition-colors" 
        onClick={() => {
          setSelectedCategories([]);
          setPriceRange([0, 10000]);
        }}
      >
        Clear All Filters
      </Button>
    </div>
  );

  return (
    <section className="py-12 md:py-20 bg-white min-h-screen">
      {/* 🟢 Main Wrapper with Premium Alignment */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">

        {/* 🟢 Page Header & Sort Options */}
        <div className="flex flex-col md:flex-row justify-between md:items-end gap-6 mb-10 border-b border-zinc-100 pb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight mb-2">Our Collection</h1>
            <p className="text-sm text-zinc-500 font-light">Showing {filteredProducts.length} premium items</p>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-[220px] bg-zinc-50 border-zinc-200 rounded-none h-11 text-xs uppercase tracking-wider font-semibold focus:ring-emerald-800 focus:ring-offset-0">
                <SelectValue placeholder="Sort Collection" />
              </SelectTrigger>
              <SelectContent className="rounded-none border-zinc-200">
                <SelectItem value="default" className="text-xs uppercase tracking-wider">Default View</SelectItem>
                <SelectItem value="latest" className="text-xs uppercase tracking-wider">New Arrivals</SelectItem>
                <SelectItem value="price-asc" className="text-xs uppercase tracking-wider">Price: Low to High</SelectItem>
                <SelectItem value="price-desc" className="text-xs uppercase tracking-wider">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              className="md:hidden flex-shrink-0 h-11 rounded-none border-zinc-200"
              onClick={() => setIsSidebarOpen(true)}
            >
              <ListFilter size={18} className="mr-2" /> <span className="text-xs uppercase tracking-widest font-bold">Filter</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-10 lg:gap-14">

          {/* 🟢 Desktop Filter Sidebar */}
          <aside className="w-full md:w-[240px] lg:w-[280px] hidden md:block bg-white h-fit sticky top-28 self-start border-r border-zinc-100 pr-8">
            <FilterSidebar />
          </aside>

          {/* 🟢 Mobile Filter Sidebar (Drawer) */}
          <AnimatePresence>
            {isSidebarOpen && (
              <>
                <motion.div
                  className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm z-40 md:hidden"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsSidebarOpen(false)}
                />
                <motion.aside
                  className="fixed top-0 left-0 h-full w-[85%] max-w-[320px] bg-white p-6 z-50 overflow-y-auto md:hidden shadow-2xl flex flex-col"
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                >
                  <div className="flex justify-between items-center mb-8 border-b border-zinc-100 pb-4">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Filter Products</h3>
                    <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className="hover:bg-zinc-100 text-zinc-500">
                      <X size={20} />
                    </Button>
                  </div>
                  
                  <div className="flex-1">
                    <FilterSidebar />
                  </div>

                  <div className="mt-8 pt-4 border-t border-zinc-100">
                    <Button 
                      className="w-full bg-zinc-900 hover:bg-emerald-800 text-white rounded-none uppercase tracking-widest text-xs h-12 transition-colors" 
                      onClick={() => setIsSidebarOpen(false)}
                    >
                      Apply & View Results
                    </Button>
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* 🟢 Product Grid Area */}
          <main className="flex-1">
            {isProdLoading ? (
              <div className="min-h-[400px] flex flex-col items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-emerald-800 mb-4" />
                <p className="text-xs uppercase tracking-widest text-zinc-400 font-medium">Loading Collection...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-32 bg-zinc-50 border border-dashed border-zinc-200">
                <LayoutGrid size={48} className="mx-auto mb-4 text-zinc-300"/>
                <p className="text-lg font-medium text-zinc-600 mb-2">No items found</p>
                <p className="text-sm text-zinc-400 font-light max-w-sm mx-auto">We couldn't find any products matching your current filters. Try adjusting your categories or price range.</p>
                <Button 
                  variant="outline" 
                  className="mt-6 rounded-none border-zinc-300 uppercase tracking-widest text-xs"
                  onClick={() => { setSelectedCategories([]); setPriceRange([0, 10000]); }}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <motion.div
                className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-12"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                layout
              >
                {filteredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </motion.div>
            )}
          </main>

        </div>
      </div>
    </section>
  );
}