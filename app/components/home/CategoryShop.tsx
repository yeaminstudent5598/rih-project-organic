// src/components/home/CategoryShop.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion, useAnimationControls, type RepeatType, type Easing } from "framer-motion";
import Link from 'next/link';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';

// === Category Interface ===
interface Category {
  _id: string;
  name: string;
  slug: string;
  imageUrl: string;
}

interface CategoryItemProps extends Category {
  ariaHidden?: boolean;
}

// === Desktop Category Item ===
const DesktopCategoryItem: React.FC<CategoryItemProps> = ({ name, slug, imageUrl, ariaHidden = false }) => (
  <Link href={`/category/${slug}`} className="flex-shrink-0 w-44 md:w-48 text-center group" aria-hidden={ariaHidden}>
    <motion.div
      className="relative w-36 h-36 md:w-40 md:h-40 mx-auto rounded-full border-2 border-emerald-800/10 overflow-hidden group-hover:border-emerald-800 group-hover:shadow-lg bg-zinc-50"
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <Image 
        src={imageUrl} 
        alt={name} 
        fill 
        sizes="(max-width: 768px) 150px, 160px"
        className="object-cover transition-transform duration-500 group-hover:scale-110" 
      />
    </motion.div>
    <h3 className="mt-4 font-semibold text-zinc-800 text-sm md:text-base uppercase tracking-wider group-hover:text-emerald-800 transition-colors">
      {name}
    </h3>
  </Link>
);

// === Mobile Category Item ===
const MobileCategoryItem: React.FC<CategoryItemProps> = ({ name, slug, imageUrl, ariaHidden = false }) => (
  <Link href={`/category/${slug}`} className="flex-shrink-0 w-28 text-center group" aria-hidden={ariaHidden}>
    <motion.div
      className="relative w-24 h-24 mx-auto rounded-full border-2 border-emerald-800/10 overflow-hidden bg-zinc-50"
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <Image 
        src={imageUrl} 
        alt={name} 
        fill 
        sizes="96px"
        className="object-cover transition-transform duration-500 group-hover:scale-110" 
      />
    </motion.div>
    <h3 className="mt-3 font-semibold text-zinc-800 text-[10px] uppercase tracking-wider group-hover:text-emerald-800 transition-colors">
      {name}
    </h3>
  </Link>
);

// === Fixed Marquee Variants ===
const linearEase: Easing = [0, 0, 1, 1];

const marqueeLeftVariants = {
  animate: {
    x: "-50%",
    transition: {
      duration: 35,
      repeat: Infinity,
      repeatType: "loop" as RepeatType,
      ease: linearEase
    }
  }
};

const marqueeRightVariants = {
  initial: { x: "-50%" },
  animate: {
    x: "0%",
    transition: {
      duration: 35,
      repeat: Infinity,
      repeatType: "loop" as RepeatType,
      ease: linearEase
    }
  }
};

interface MarqueeRowProps {
  items: Category[];
  direction: 'left' | 'right';
  controls: ReturnType<typeof useAnimationControls>;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  ItemComponent: React.FC<CategoryItemProps>;
  itemPaddingClass: string;
}

const MarqueeRow: React.FC<MarqueeRowProps> = ({ items, direction, controls, onMouseEnter, onMouseLeave, ItemComponent, itemPaddingClass }) => {
  // যদি আইটেম কম থাকে, তবে লুপ সুন্দর দেখানোর জন্য অ্যারে ৩ বার ডুপ্লিকেট করা হলো
  const displayItems = items.length < 5 ? [...items, ...items, ...items, ...items] : [...items, ...items];

  return (
    <div
      className="w-full overflow-hidden py-4"
      style={{ maskImage: 'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)' }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onTouchStart={onMouseEnter}
      onTouchEnd={onMouseLeave}
    >
      <motion.div
        className="flex flex-nowrap w-max"
        variants={direction === 'left' ? marqueeLeftVariants : marqueeRightVariants}
        initial={direction === 'right' ? "initial" : undefined}
        animate={controls}
      >
        {displayItems.map((item, index) => (
          <div key={`${item._id}-${direction}-${index}`} className={itemPaddingClass}>
            <ItemComponent {...item} ariaHidden={index >= items.length} />
          </div>
        ))}
      </motion.div>
    </div>
  );
};

const CategoryShop = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const controlsDesktop = useAnimationControls();
  const controlsMobile1 = useAnimationControls();
  const controlsMobile2 = useAnimationControls();

  // 🟢 Fetch Categories API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        const json = await res.json();
        
        if (json.success && json.data) {
          setCategories(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // 🟢 Start Animation only after data is loaded
  useEffect(() => {
    if (!isLoading && categories.length > 0) {
      controlsDesktop.start("animate");
      controlsMobile1.start("animate");
      controlsMobile2.start("animate");
    }
  }, [isLoading, categories.length, controlsDesktop, controlsMobile1, controlsMobile2]);

  const handleMouseEnterDesktop = () => controlsDesktop.stop();
  const handleMouseLeaveDesktop = () => controlsDesktop.start("animate");
  const handleMouseEnterMobile1 = () => controlsMobile1.stop();
  const handleMouseLeaveMobile1 = () => controlsMobile1.start("animate");
  const handleMouseEnterMobile2 = () => controlsMobile2.stop();
  const handleMouseLeaveMobile2 = () => controlsMobile2.start("animate");

  if (isLoading) {
    return (
      <section className="w-full py-16 bg-white flex flex-col items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-300 mb-4" />
        <p className="text-xs uppercase tracking-widest text-zinc-400 font-medium">Loading Categories...</p>
      </section>
    );
  }

  if (categories.length === 0) return null;

  // Split categories for mobile view
  const half = Math.ceil(categories.length / 2);
  const categoriesMobileRow1 = categories.slice(0, half);
  const categoriesMobileRow2 = categories.slice(half);

  return (
    <section className="w-full py-12 md:py-20 bg-white overflow-hidden border-t border-zinc-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 uppercase tracking-widest">Shop By Category</h2>
          <div className="w-16 h-0.5 bg-emerald-800 mx-auto mt-4"></div>
        </div>

        {/* Desktop View */}
        <div className="hidden md:block">
          <MarqueeRow
            items={categories}
            direction="left"
            controls={controlsDesktop}
            onMouseEnter={handleMouseEnterDesktop}
            onMouseLeave={handleMouseLeaveDesktop}
            ItemComponent={DesktopCategoryItem}
            itemPaddingClass="px-6"
          />
        </div>

        {/* Mobile View */}
        <div className="block md:hidden space-y-4">
          <MarqueeRow
            items={categoriesMobileRow1}
            direction="left"
            controls={controlsMobile1}
            onMouseEnter={handleMouseEnterMobile1}
            onMouseLeave={handleMouseLeaveMobile1}
            ItemComponent={MobileCategoryItem}
            itemPaddingClass="px-3"
          />
          {categoriesMobileRow2.length > 0 && (
            <MarqueeRow
              items={categoriesMobileRow2}
              direction="right"
              controls={controlsMobile2}
              onMouseEnter={handleMouseEnterMobile2}
              onMouseLeave={handleMouseLeaveMobile2}
              ItemComponent={MobileCategoryItem}
              itemPaddingClass="px-3"
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default CategoryShop;