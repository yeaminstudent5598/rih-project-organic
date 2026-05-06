// app/components/shared/Navbar.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Phone, Search, Truck, User, ShoppingCart,
  Home, List, X, ArrowRight, Tag, Loader2, ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence, type TargetAndTransition } from 'framer-motion';
import Marquee from 'react-fast-marquee';
import { cn } from '@/app/lib/utils';
import { useSession, signOut } from 'next-auth/react';
import useSWR from 'swr';
import { fetcher } from '@/app/lib/fetcher';

// ─── Types ───────────────────────────────────────────────────────────────────
interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface SearchProduct {
  _id: string;
  name: string;
  price: number;
  oldPrice?: number;
  imageUrl: string;
  category: string;
  discount?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const iconHoverEffect: TargetAndTransition = {
  scale: 1.1,
  transition: { type: 'spring', stiffness: 300 },
};

const mobileNavLinks = [
  { name: 'Home',   href: '/',       icon: Home },
  { name: 'Shop',   href: '/products', icon: List },
  { name: 'Account',href: '/login',    icon: User },
  { name: 'Cart',   href: '/cart',     icon: ShoppingCart },
  { name: 'Search', href: '#search',   icon: Search },
];

const MotionImage = motion(Image);

// ─── Debounce Hook ────────────────────────────────────────────────────────────
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// ─── SearchBar Component ──────────────────────────────────────────────────────
interface SearchBarProps {
  className?: string;
  inputClassName?: string;
  onClose?: () => void;
  autoFocus?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  className,
  inputClassName,
  onClose,
  autoFocus = false,
}) => {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (debouncedQuery.trim().length < 1) {
      setResults([]);
      setIsOpen(false);
      return;
    }
    const controller = new AbortController();
    setIsLoading(true);
    fetch(`/api/products/search?q=${encodeURIComponent(debouncedQuery)}&limit=6`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          setResults(json.data);
          setIsOpen(true);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      })
      .finally(() => setIsLoading(false));
    return () => controller.abort();
  }, [debouncedQuery]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsOpen(false);
    onClose?.();
    router.push(`/products?searchTerm=${encodeURIComponent(query.trim())}`);
  };

  const handleResultClick = (productId: string) => {
    setIsOpen(false);
    setQuery('');
    onClose?.();
    router.push(`/products/${productId}`);
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <form onSubmit={handleSubmit}>
        <div className="flex w-full border border-zinc-200 rounded-sm overflow-hidden focus-within:border-zinc-500 transition-all duration-200 focus-within:shadow-sm">
          <div className="relative flex-grow">
            <Input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => results.length > 0 && setIsOpen(true)}
              placeholder="Search abayas, hijabs, or dates..."
              className={cn(
                'border-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-zinc-50 text-sm shadow-none rounded-none pr-8 h-11',
                inputClassName
              )}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <Button type="submit" variant="ghost" className="bg-zinc-50 hover:bg-zinc-900 hover:text-white text-zinc-600 rounded-none px-5 h-11 transition-colors">
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
          </Button>
        </div>
      </form>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border border-zinc-200 shadow-xl rounded-sm z-[999] overflow-hidden">
            {results.length > 0 ? (
              <ul className="divide-y divide-zinc-50">
                {results.map((product) => (
                  <li key={product._id}>
                    <button type="button" onClick={() => handleResultClick(product._id)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 transition-colors text-left group">
                      <div className="relative w-11 h-11 rounded-sm overflow-hidden bg-zinc-100 flex-shrink-0 border border-zinc-100">
                        <Image src={product.imageUrl} alt={product.name} fill className="object-cover" sizes="44px" />
                      </div>
                      <div className="flex-grow min-w-0">
                        <p className="text-xs font-semibold text-zinc-800 truncate group-hover:text-zinc-900">{product.name}</p>
                        <span className="text-[10px] text-zinc-400 uppercase tracking-wide flex items-center gap-1"><Tag size={10} />{product.category}</span>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <span className="text-xs font-bold text-zinc-900">৳{product.price.toLocaleString()}</span>
                      </div>
                      <ArrowRight size={14} className="text-zinc-300 group-hover:text-zinc-500 flex-shrink-0 transition-colors" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-6 text-center"><Search size={24} className="mx-auto text-zinc-300 mb-2" /><p className="text-xs text-zinc-400">No products found</p></div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Mobile Search Overlay ─────────────────────────────────────────────────────
const MobileSearchOverlay = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] flex flex-col">
        <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }} className="relative bg-white px-4 pt-5 pb-5 shadow-2xl">
          <div className="flex items-center gap-3 mb-4">
            <Search size={20} className="text-zinc-400 flex-shrink-0" />
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Search Products</span>
            <button onClick={onClose} className="ml-auto p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-500"><X size={18} /></button>
          </div>
          <SearchBar autoFocus onClose={onClose} />
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// ─── Category Hover Item Component ───────────────────────────────────────────
const CategoryHoverItem = ({ category, pathname }: { category: Category, pathname: string }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  // Hover করলে শুধুমাত্র এই ক্যাটাগরির ৪টি প্রোডাক্ট লোড হবে
  const { data: res } = useSWR(
    isHovered ? `/api/products?category=${encodeURIComponent(category.name)}&limit=4` : null,
    fetcher
  );
  
  const products = res?.data || [];
  const isLoading = !res && isHovered;

  return (
    <li
      className="relative group py-2 -my-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        href={`/category/${category.slug}`}
        className={cn(
          'text-xs font-semibold uppercase tracking-widest transition-colors',
          pathname === `/category/${category.slug}` ? 'text-zinc-900 border-b border-zinc-900 pb-1' : 'text-zinc-500 hover:text-zinc-900'
        )}
      >
        {category.name}
      </Link>

      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 mt-2 w-[340px] bg-white border border-zinc-100 shadow-xl z-50 p-4"
          >
            {isLoading ? (
              <div className="flex justify-center p-6"><Loader2 className="animate-spin h-5 w-5 text-emerald-800" /></div>
            ) : products.length > 0 ? (
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 border-b border-zinc-50 pb-2">Top in {category.name}</h4>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {products.map((p: any) => (
                    <Link key={p._id} href={`/product/${p._id}`} className="flex flex-col gap-2 group/item hover:bg-zinc-50 p-2 transition-colors border border-transparent hover:border-zinc-100">
                      <div className="relative h-20 w-full bg-zinc-100 flex-shrink-0">
                        {p.imageUrl ? <Image src={p.imageUrl} alt={p.name} fill className="object-cover" /> : null}
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-800 line-clamp-1 group-hover/item:text-emerald-800">{p.name}</h4>
                        <p className="text-[11px] font-bold text-zinc-900 mt-0.5">৳{p.price}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link href={`/category/${category.slug}`} className="block text-center text-[10px] font-bold uppercase tracking-widest text-emerald-800 hover:underline bg-emerald-50 py-2">
                  View All Products <ArrowRight size={12} className="inline mb-0.5" />
                </Link>
              </div>
            ) : (
              <div className="text-center p-6 text-[10px] text-zinc-400 uppercase tracking-widest">No products available</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
};


// ─── Main Navbar ──────────────────────────────────────────────────────────────
const Navbar = () => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const token = (session as any)?.accessToken;

  const [categories, setCategories] = useState<Category[]>([]);
  const [isCatLoading, setIsCatLoading] = useState(true);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isCartHovered, setIsCartHovered] = useState(false);

  // Unified Cart State for Navbar Summary
  const [navCartItems, setNavCartItems] = useState<any[]>([]);

  // Fetch DB Cart for Summary
  const { data: cartRes, mutate: mutateCart } = useSWR(token ? '/api/v1/cart' : null, (url) => fetcher(url, token));

  // Sync Cart Data
  useEffect(() => {
    const syncCart = () => {
      if (session?.user) {
        setNavCartItems(cartRes?.data?.items || []);
      } else {
        const guestCart = localStorage.getItem('guestCart');
        setNavCartItems(guestCart ? JSON.parse(guestCart) : []);
      }
    };
    syncCart();
    window.addEventListener('cartUpdated', syncCart);
    return () => window.removeEventListener('cartUpdated', syncCart);
  }, [session, cartRes]);

  const cartItemCount = navCartItems.length;
  const cartSubtotal = navCartItems.reduce((acc, item) => {
    const price = session ? item.price : item.price;
    return acc + (price * item.quantity);
  }, 0);

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then((json) => {
      if (json.success && json.data) setCategories(json.data);
    }).catch(console.error).finally(() => setIsCatLoading(false));
  }, []);

  useEffect(() => { setIsMobileSearchOpen(false); }, [pathname]);

  return (
    <>
      <MobileSearchOverlay isOpen={isMobileSearchOpen} onClose={() => setIsMobileSearchOpen(false)} />

      {/* ════════════════════════════════════════
          DESKTOP HEADER
      ════════════════════════════════════════ */}
      <header className="w-full sticky top-0 z-50 bg-white hidden md:block">
        <div className="bg-zinc-950 text-zinc-100 py-2">
          <div className="max-w-[1440px] mx-auto flex justify-between items-center px-4 md:px-8 text-xs font-light tracking-widest">
            <div className="flex items-center gap-2 flex-shrink-0 text-amber-500">
              <Phone size={16} /><span className="text-zinc-100">+880193736283</span>
            </div>
            <div className="hidden md:block flex-grow overflow-hidden mx-8">
              <Marquee pauseOnHover speed={35} gradient={false}>
                <span className="mx-12">DISCOVER EXCLUSIVE SAUDI ABAYAS & PREMIUM ARABIAN DATES. FAST DELIVERY ACROSS BANGLADESH. ✨</span>
              </Marquee>
            </div>
          </div>
        </div>

        <div className="bg-white py-5 border-b border-zinc-100">
          <div className="max-w-[1440px] mx-auto flex justify-between items-center px-4 md:px-8 gap-6">
            <Link href="/" className="flex-shrink-0">
              <MotionImage src="https://i.ibb.co/vxsq679p/Gemini-Generated-Image-deyncbdeyncbdeyn-removebg-preview.png" alt="Brand Logo" className="h-12 md:h-14 w-auto object-contain" whileHover={{ scale: 1.02 }} width={150} height={56} priority />
            </Link>

            <div className="flex-grow max-w-2xl hidden md:block mx-8"><SearchBar /></div>

            <div className="hidden md:flex items-center gap-8 flex-shrink-0 text-zinc-700">
              <motion.div whileHover={iconHoverEffect}>
                <Link href="/profile/orders" className="flex items-center gap-2 hover:text-amber-600 transition-colors text-sm font-medium">
                  <Truck size={24} strokeWidth={1.5} /><span className="hidden lg:block">Track Order</span>
                </Link>
              </motion.div>

              {session?.user ? (
                <div className="flex items-center gap-4">
                  <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <User size={24} strokeWidth={1.5} /><span className="hidden lg:block">{session.user.name}</span>
                  </motion.div>
                  <button onClick={() => signOut({ callbackUrl: '/' })} className="text-xs text-zinc-500 hover:text-red-600 transition-colors uppercase tracking-wider font-semibold">Logout</button>
                </div>
              ) : (
                <motion.div whileHover={iconHoverEffect}>
                  <Link href="/login" className="flex items-center gap-2 hover:text-amber-600 transition-colors text-sm font-medium">
                    <User size={24} strokeWidth={1.5} /><span className="hidden lg:block">Sign In</span>
                  </Link>
                </motion.div>
              )}

              {/* Cart Icon with Hover Summary */}
              <div 
                className="relative group py-2"
                onMouseEnter={() => setIsCartHovered(true)}
                onMouseLeave={() => setIsCartHovered(false)}
              >
                <Link href="/cart" className="relative hover:text-amber-600 transition-colors flex items-center">
                  <ShoppingCart size={28} strokeWidth={1.5} />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-zinc-900 text-white rounded-full h-5 w-5 flex items-center justify-center text-[11px] font-bold shadow-sm">
                      {cartItemCount}
                    </span>
                  )}
                </Link>

                <AnimatePresence>
                  {isCartHovered && (
                    <motion.div 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      className="absolute top-full right-0 w-80 bg-white border border-zinc-100 shadow-2xl z-50 p-5 overflow-hidden"
                    >
                      <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-900 border-b border-zinc-50 pb-3 mb-4">
                        Your Shopping Bag ({cartItemCount})
                      </h3>

                      {cartItemCount > 0 ? (
                        <>
                          <div className="max-h-64 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-100">
                            {navCartItems.map((item: any) => (
                              <div key={item.productId || item.product?._id} className="flex gap-3 mb-4 last:mb-0">
                                <div className="relative h-14 w-14 bg-zinc-50 border border-zinc-100 flex-shrink-0">
                                  <Image 
                                    src={session ? item.product?.imageUrl : item.imageUrl} 
                                    alt="Product" fill className="object-cover" 
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-[11px] font-bold text-zinc-800 truncate uppercase tracking-tight">
                                    {session ? item.product?.name : item.name}
                                  </h4>
                                  <p className="text-[10px] text-zinc-500 mt-0.5">
                                    Qty: {item.quantity} × ৳{item.price}
                                  </p>
                                </div>
                                <div className="text-[11px] font-bold text-zinc-900">
                                  ৳{item.price * item.quantity}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="mt-5 pt-4 border-t border-zinc-100">
                            <div className="flex justify-between items-center mb-4">
                              <span className="text-[10px] font-bold uppercase text-zinc-400">Subtotal</span>
                              <span className="text-sm font-bold text-emerald-800">৳{cartSubtotal}</span>
                            </div>
                            <div className="flex gap-2">
                              <Link href="/cart" className="flex-1">
                                <Button variant="outline" className="w-full h-10 rounded-none border-zinc-200 text-[10px] uppercase font-bold tracking-widest hover:bg-zinc-50">
                                  View Bag
                                </Button>
                              </Link>
                              <Link href="/checkout" className="flex-1">
                                <Button className="w-full h-10 rounded-none bg-emerald-800 hover:bg-emerald-900 text-[10px] uppercase font-bold tracking-widest">
                                  Checkout
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="py-8 text-center">
                          <ShoppingBag size={32} className="mx-auto text-zinc-200 mb-3" />
                          <p className="text-[11px] text-zinc-400 uppercase tracking-widest">Bag is empty</p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* 🟢 Desktop Category Nav with Hover Product Previews */}
        <nav className="bg-white border-b border-zinc-100 hidden md:flex min-h-[46px] relative z-40">
          <div className="max-w-[1440px] mx-auto px-4 md:px-8 w-full flex items-center">
            <ul className="flex items-center gap-x-8 py-3.5">
              <li>
                <Link href="/" className={cn('text-xs font-semibold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors', pathname === '/' && 'text-zinc-900')}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className={cn('text-xs font-semibold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors', pathname === '/products' && 'text-zinc-900')}>
                  Shop All
                </Link>
              </li>
              
              {/* Category List Render */}
              {isCatLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <li key={i} className="h-4 w-24 bg-zinc-100 animate-pulse rounded" />
                ))
              ) : (
                categories.map((cat) => (
                  <CategoryHoverItem key={cat._id} category={cat} pathname={pathname} />
                ))
              )}
            </ul>
          </div>
        </nav>
      </header>

      {/* ════════════════════════════════════════
          MOBILE TOP BAR
      ════════════════════════════════════════ */}
      <header className="md:hidden sticky top-0 z-50 bg-white border-b border-zinc-100 shadow-sm">
        <div className="flex items-center justify-between px-4 h-16">
          <Link href="/"><Image src="https://i.ibb.co/vxsq679p/Gemini-Generated-Image-deyncbdeyncbdeyn-removebg-preview.png" alt="Brand Logo" width={120} height={48} className="h-10 w-auto object-contain" priority /></Link>
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileSearchOpen(true)} className="p-2 rounded-full text-zinc-600 transition-colors"><Search size={24} /></button>
            <Link href="/cart" className="relative p-2 rounded-full text-zinc-600 transition-colors">
              <ShoppingCart size={26} />
              {cartItemCount > 0 && <span className="absolute top-0.5 right-0 bg-zinc-900 text-white rounded-full h-4 w-4 flex items-center justify-center text-[10px] font-bold">{cartItemCount}</span>}
            </Link>
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════════
          MOBILE BOTTOM NAV
      ════════════════════════════════════════ */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <nav className="flex justify-around items-stretch h-16">
          {mobileNavLinks.map((link) => {
            const isSearch = link.href === '#search';
            const isActive = !isSearch && ((link.href === '/' && pathname === '/') || (link.href !== '/' && pathname.startsWith(link.href)));
            return isSearch ? (
              <button key={link.name} onClick={() => setIsMobileSearchOpen(true)} className={cn('flex flex-col items-center justify-center text-[10px] font-medium w-full uppercase tracking-wider', isMobileSearchOpen ? 'text-amber-600' : 'text-zinc-400')}><link.icon size={24} className="mb-1" /><span>{link.name}</span></button>
            ) : (
              <Link key={link.name} href={link.href} className={cn('flex flex-col items-center justify-center text-[10px] font-medium w-full uppercase tracking-wider', isActive ? 'text-amber-600' : 'text-zinc-400')}><link.icon size={24} className="mb-1" /><span>{link.name}</span></Link>
            );
          })}
        </nav>
      </div>
      <div className="md:hidden h-16" />
    </>
  );
};

export default Navbar;