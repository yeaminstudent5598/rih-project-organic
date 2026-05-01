'use client'; 

import React, { useState, useEffect } from 'react'; 
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Package,
  ShoppingCart,
  Users,
  LineChart,
  Menu,
  Settings,
  LogOut,
  LayoutGrid,
  ImageIcon,
  PlaySquare,
  ExternalLink // নতুন আইকন
} from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '../lib/utils';
import { signOut, useSession } from 'next-auth/react';

const adminNavLinks = [
  { name: 'Dashboard', href: '/admin', icon: Home, exact: true },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Banners', href: '/admin/banners', icon: ImageIcon },
  { name: 'Stories', href: '/admin/stories', icon: PlaySquare },
  { name: 'Categories', href: '/admin/categories', icon: LayoutGrid },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Customers', href: '/admin/customers', icon: Users },
  { name: 'Analytics', href: '/admin/analytics', icon: LineChart },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const renderNavLinks = () => (
     <nav className="flex-1 overflow-auto py-4 px-2 text-base font-medium lg:px-4">
      {/* View Store Option */}
      <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-3 my-1 transition-all text-amber-400 hover:bg-gray-800">
        <ExternalLink className="h-5 w-5" />
        <span className="flex-grow">View Store</span>
      </Link>
      <div className="my-2 border-t border-gray-800" />
      
      {adminNavLinks.map((link) => {
        const isActive = (link.exact ? pathname === link.href : (pathname ? pathname.startsWith(link.href) : false));
        return (
          <Link
            key={link.name}
            href={link.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-3 my-1 transition-all",
              isActive ? 'bg-emerald-600 text-white font-semibold shadow-inner' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            )}
          >
            <link.icon className="h-5 w-5 flex-shrink-0" />
            <span className="flex-grow">{link.name}</span>
          </Link>
        );
      })}
    </nav>
  );

  if (!hasMounted) return null;

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-zinc-800 bg-zinc-950 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b border-zinc-800 px-4 lg:h-[60px] lg:px-6">
            <Link href="/admin" className="flex items-center gap-2 font-semibold text-white">
              <div className="bg-emerald-600 p-1.5 rounded-lg">
                <Package className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg tracking-wider uppercase">Rihlaal Admin</span>
            </Link>
          </div>
          {renderNavLinks()}
        </div>
      </aside>

      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-white px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden h-9 w-9">
                 <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 bg-zinc-950 border-r-0 w-[280px]">
              <div className="flex h-14 items-center border-b border-zinc-800 px-6">
                <span className="text-white font-bold uppercase tracking-widest">Rihlaal Braka</span>
              </div>
              {renderNavLinks()}
            </SheetContent>
          </Sheet>

          <div className="w-full flex-1" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9 border border-emerald-100">
                  <AvatarImage src={session?.user?.image || ""} />
                  <AvatarFallback className="bg-emerald-50 text-emerald-700 text-xs font-bold">AD</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{session?.user?.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">{session?.user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/" target="_blank" className="cursor-pointer">
                  <ExternalLink className="mr-2 h-4 w-4" /> View Store
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/admin/settings" className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" /> Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => signOut()} className="text-red-500 cursor-pointer focus:bg-red-50">
                <LogOut className="mr-2 h-4 w-4"/> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-8 lg:p-8 bg-zinc-50/50">
          {children}
        </main>
      </div>
    </div>
  );
}