// app/components/shared/Navbar.tsx
'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Phone, Search, Truck, User, ShoppingCart,
  Home, List, X, ArrowRight, Tag, Loader2,
} from 'lucide-react';
import { motion, AnimatePresence, type TargetAndTransition } from 'framer-motion';
import Marquee from 'react-fast-marquee';
import { cn } from '@/app/lib/utils';
import { useSession, signOut } from 'next-auth/react';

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
  { name: 'Home',   href: '/',         icon: Home },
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

  // Auto focus
  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  // Fetch search results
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

  // Click outside → close dropdown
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

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    inputRef.current?.focus();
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
                'border-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-zinc-50 text-sm shadow-none rounded-none pr-8',
                inputClassName
              )}
            />
            {/* Clear button */}
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <Button
            type="submit"
            variant="ghost"
            className="bg-zinc-50 hover:bg-zinc-900 hover:text-white text-zinc-600 rounded-none px-5 transition-colors duration-200 flex-shrink-0"
          >
            {isLoading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Search size={17} />
            )}
          </Button>
        </div>
      </form>

      {/* ── Dropdown Results ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border border-zinc-200 shadow-xl rounded-sm z-[999] overflow-hidden"
          >
            {results.length > 0 ? (
              <>
                <ul className="divide-y divide-zinc-50">
                  {results.map((product) => (
                    <li key={product._id}>
                      <button
                        type="button"
                        onClick={() => handleResultClick(product._id)}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 transition-colors text-left group"
                      >
                        {/* Product Image */}
                        <div className="relative w-11 h-11 rounded-sm overflow-hidden bg-zinc-100 flex-shrink-0 border border-zinc-100">
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="44px"
                          />
                        </div>

                        {/* Product Info */}
                        <div className="flex-grow min-w-0">
                          <p className="text-xs font-semibold text-zinc-800 truncate group-hover:text-zinc-900">
                            {product.name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-zinc-400 uppercase tracking-wide flex items-center gap-1">
                              <Tag size={9} />
                              {product.category}
                            </span>
                          </div>
                        </div>

                        {/* Price */}
                        <div className="flex-shrink-0 text-right">
                          <span className="text-xs font-bold text-zinc-900">
                            ৳{product.price.toLocaleString()}
                          </span>
                          {product.oldPrice && product.oldPrice > product.price && (
                            <span className="block text-[10px] text-zinc-400 line-through">
                              ৳{product.oldPrice.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <ArrowRight size={13} className="text-zinc-300 group-hover:text-zinc-500 flex-shrink-0 transition-colors" />
                      </button>
                    </li>
                  ))}
                </ul>

                {/* View all results link */}
                <div className="border-t border-zinc-100 px-4 py-2.5 bg-zinc-50">
                  <button
                    type="button"
                    onClick={handleSubmit as any}
                    className="text-xs text-amber-600 hover:text-amber-700 font-semibold uppercase tracking-wider flex items-center gap-1 transition-colors"
                  >
                    View all results for &quot;{query}&quot;
                    <ArrowRight size={12} />
                  </button>
                </div>
              </>
            ) : (
              <div className="px-4 py-6 text-center">
                <Search size={22} className="mx-auto text-zinc-300 mb-2" />
                <p className="text-xs text-zinc-400">
                  No products found for &quot;<span className="font-semibold">{query}</span>&quot;
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Mobile Search Overlay ─────────────────────────────────────────────────────
interface MobileSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileSearchOverlay: React.FC<MobileSearchOverlayProps> = ({ isOpen, onClose }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[200] flex flex-col"
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Search Panel */}
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          className="relative bg-white px-4 pt-5 pb-4 shadow-2xl"
        >
          <div className="flex items-center gap-3 mb-3">
            <Search size={16} className="text-zinc-400 flex-shrink-0" />
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
              Search Products
            </span>
            <button
              onClick={onClose}
              className="ml-auto p-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-500 transition-colors"
            >
              <X size={15} />
            </button>
          </div>
          <SearchBar autoFocus onClose={onClose} />
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// ─── Main Navbar ──────────────────────────────────────────────────────────────
const Navbar = () => {
  const pathname = usePathname();
  const cartItemCount = 0; // Replace with your cart context
  const { data: session } = useSession();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isCatLoading, setIsCatLoading] = useState(true);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // Fetch Categories
  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) setCategories(json.data);
      })
      .catch(console.error)
      .finally(() => setIsCatLoading(false));
  }, []);

  // Close mobile search on route change
  useEffect(() => {
    setIsMobileSearchOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile search is open
  useEffect(() => {
    document.body.style.overflow = isMobileSearchOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMobileSearchOpen]);

  return (
    <>
      {/* ── Mobile Search Overlay ── */}
      <MobileSearchOverlay
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
      />

      {/* ════════════════════════════════════════
          DESKTOP HEADER (md+)
      ════════════════════════════════════════ */}
      <header className="w-full sticky top-0 z-50 bg-white hidden md:block">
        {/* Top Bar */}
        <div className="bg-zinc-950 text-zinc-100 py-2">
          <div className="max-w-[1440px] mx-auto flex justify-between items-center px-4 md:px-8 text-xs font-light tracking-widest">
            <div className="flex items-center gap-2 flex-shrink-0 text-amber-500">
              <Phone size={14} />
              <span className="text-zinc-100">+880193736283</span>
            </div>
            <div className="hidden md:block flex-grow overflow-hidden mx-8">
              <Marquee pauseOnHover speed={35} gradient={false}>
                <span className="mx-12">
                  DISCOVER EXCLUSIVE SAUDI ABAYAS & PREMIUM ARABIAN DATES. FAST DELIVERY ACROSS BANGLADESH. ✨
                </span>
              </Marquee>
            </div>
          </div>
        </div>

        {/* Main Header */}
        <div className="bg-white py-5 border-b border-zinc-100">
          <div className="max-w-[1440px] mx-auto flex justify-between items-center px-4 md:px-8 gap-6">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <MotionImage
                src="https://i.ibb.co/vxsq679p/Gemini-Generated-Image-deyncbdeyncbdeyn-removebg-preview.png"
                alt="Brand Logo"
                className="h-12 md:h-14 w-auto object-contain"
                whileHover={{ scale: 1.02 }}
                width={150}
                height={56}
                priority
              />
            </Link>

            {/* Desktop Search */}
            <div className="flex-grow max-w-2xl hidden md:block mx-8">
              <SearchBar />
            </div>

            {/* Desktop Icons */}
            <div className="hidden md:flex items-center gap-6 flex-shrink-0 text-zinc-700">
              <motion.div whileHover={iconHoverEffect}>
                <Link
                  href="/dashboard/orders"
                  className="flex items-center gap-2 hover:text-amber-600 transition-colors text-sm font-medium"
                >
                  <Truck size={20} strokeWidth={1.5} />
                  <span className="hidden lg:block">Track Order</span>
                </Link>
              </motion.div>

              {session?.user ? (
                <div className="flex items-center gap-4">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-2 text-sm font-medium cursor-pointer"
                  >
                    <User size={20} strokeWidth={1.5} />
                    <span className="hidden lg:block">{session.user.name}</span>
                  </motion.div>
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="text-xs text-zinc-500 hover:text-red-600 transition-colors uppercase tracking-wider font-semibold"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <motion.div whileHover={iconHoverEffect}>
                  <Link
                    href="/login"
                    className="flex items-center gap-2 hover:text-amber-600 transition-colors text-sm font-medium"
                  >
                    <User size={20} strokeWidth={1.5} />
                    <span className="hidden lg:block">Sign In</span>
                  </Link>
                </motion.div>
              )}

              {/* Cart */}
              <motion.div whileHover={iconHoverEffect}>
                <Link href="/cart" className="relative hover:text-amber-600 transition-colors">
                  <ShoppingCart size={22} strokeWidth={1.5} />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-zinc-900 text-white rounded-full h-4 w-4 flex items-center justify-center text-[10px] font-bold">
                      {cartItemCount}
                    </span>
                  )}
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Category Nav */}
        <nav className="bg-white border-b border-zinc-100 hidden md:flex min-h-[46px]">
          <div className="max-w-[1440px] mx-auto px-4 md:px-8 w-full flex items-center">
            <ul className="flex flex-wrap items-center gap-x-8 gap-y-2 py-3.5">
              <li>
                <Link
                  href="/products"
                  className={cn(
                    'text-xs font-semibold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors duration-300',
                    pathname === '/products' && 'text-zinc-900 border-b border-zinc-900 pb-1'
                  )}
                >
                  All
                </Link>
              </li>
              {isCatLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <li key={i} className="h-4 w-24 bg-zinc-100 animate-pulse rounded" />
                  ))
                : categories.map((cat) => {
                    const href = `/category/${cat.slug}`;
                    return (
                      <li key={cat._id}>
                        <Link
                          href={href}
                          className={cn(
                            'text-xs font-semibold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors duration-300 whitespace-nowrap',
                            pathname === href && 'text-zinc-900 border-b border-zinc-900 pb-1'
                          )}
                        >
                          {cat.name}
                        </Link>
                      </li>
                    );
                  })}
            </ul>
          </div>
        </nav>
      </header>

      {/* ════════════════════════════════════════
          MOBILE TOP BAR
      ════════════════════════════════════════ */}
      <header className="md:hidden sticky top-0 z-50 bg-white border-b border-zinc-100 shadow-sm">
        <div className="flex items-center justify-between px-4 h-14">
          {/* Logo */}
          <Link href="/">
            <Image
              src="https://i.ibb.co/vxsq679p/Gemini-Generated-Image-deyncbdeyncbdeyn-removebg-preview.png"
              alt="Brand Logo"
              width={110}
              height={44}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>

          {/* Mobile Right Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSearchOpen(true)}
              className="p-2 rounded-full text-zinc-600 hover:bg-zinc-100 transition-colors"
              aria-label="Open search"
            >
              <Search size={20} strokeWidth={1.5} />
            </button>
            <Link href="/cart" className="relative p-2 rounded-full text-zinc-600 hover:bg-zinc-100 transition-colors">
              <ShoppingCart size={20} strokeWidth={1.5} />
              {cartItemCount > 0 && (
                <span className="absolute top-1 right-1 bg-zinc-900 text-white rounded-full h-3.5 w-3.5 flex items-center justify-center text-[9px] font-bold">
                  {cartItemCount}
                </span>
              )}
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
            const isActive =
              !isSearch &&
              ((link.href === '/' && pathname === '/') ||
                (link.href !== '/' && pathname.startsWith(link.href)));

            if (isSearch) {
              return (
                <button
                  key={link.name}
                  onClick={() => setIsMobileSearchOpen(true)}
                  className={cn(
                    'flex flex-col items-center justify-center text-[10px] font-medium transition-colors w-full uppercase tracking-wider',
                    isMobileSearchOpen ? 'text-amber-600' : 'text-zinc-400 hover:text-zinc-800'
                  )}
                >
                  <link.icon
                    size={20}
                    strokeWidth={isMobileSearchOpen ? 2 : 1.5}
                    className="mb-1"
                  />
                  <span>{link.name}</span>
                </button>
              );
            }

            return (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  'flex flex-col items-center justify-center text-[10px] font-medium transition-colors w-full uppercase tracking-wider',
                  isActive ? 'text-amber-600' : 'text-zinc-400 hover:text-zinc-800'
                )}
              >
                <link.icon size={20} strokeWidth={isActive ? 2 : 1.5} className="mb-1" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom nav spacer */}
      <div className="md:hidden h-16" />
    </>
  );
};

export default Navbar;