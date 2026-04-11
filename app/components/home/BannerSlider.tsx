// app/components/home/BannerSlider.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Slider from 'react-slick';
import { Loader2 } from 'lucide-react';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// 🟢 Banner Interface
interface Banner {
  _id: string;
  title?: string;
  link?: string;
  imageUrl: string;
  isActive: boolean;
}

const DynamicBannerSlider = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 🟢 Fetch Active Banners from Database
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        // শুধু Active ব্যানারগুলো ফেচ করছি
        const res = await fetch('/api/v1/banners?isActive=true');
        const json = await res.json();
        
        if (json.success && json.data) {
          setBanners(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch banners:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBanners();
  }, []);

  const settings = {
    dots: true,
    infinite: true,
    speed: 800,
    autoplay: true,
    autoplaySpeed: 4000,
    arrows: false,
    slidesToShow: 1,
    slidesToScroll: 1,
    pauseOnHover: true,
  };

  // 🟢 Loading Skeleton (ব্যানার লোড হওয়ার সময় সুন্দর একটি এনিমেশন দেখাবে)
  if (isLoading) {
    return (
      <section className="w-full pt-4 pb-2">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8">
          <div className="relative w-full aspect-[2/1] md:aspect-[21/9] max-h-[500px] rounded-md bg-zinc-100 animate-pulse flex flex-col items-center justify-center border border-zinc-200">
            <Loader2 className="h-8 w-8 animate-spin text-zinc-300 mb-2" />
            <span className="text-xs uppercase tracking-widest text-zinc-400 font-medium">Loading Experience...</span>
          </div>
        </div>
      </section>
    );
  }

  // 🟢 যদি ডাটাবেসে কোনো ব্যানার না থাকে, তবে এই Fallback ব্যানারটি দেখাবে
  if (banners.length === 0) {
    return null; // অথবা আপনি চাইলে এখানে একটি ডিফল্ট স্ট্যাটিক ব্যানারও রাখতে পারেন
  }

  return (
    <section className="w-full pt-4 pb-2">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="relative rounded-md overflow-hidden bg-zinc-50 border border-zinc-100">
          <Slider {...settings}>
            {banners.map((banner, index) => (
              <div 
                key={banner._id} 
                className="relative w-full aspect-[2/1] md:aspect-[21/9] max-h-[500px]"
              >
                {/* লিংকে ক্লিক করলে নির্দিষ্ট পেজে নিয়ে যাবে, ডিফল্ট '/' */}
                <Link href={banner.link || '/'} aria-label={banner.title || "Promotional Banner"}>
                  <Image
                    src={banner.imageUrl}
                    alt={banner.title || `Banner ${index + 1}`}
                    fill
                    priority={index === 0} // শুধুমাত্র প্রথম ইমেজটি দ্রুত লোড হওয়ার জন্য প্রায়োরিটি পাবে
                    style={{ objectFit: 'cover', objectPosition: 'center' }}
                    className="cursor-pointer hover:scale-[1.02] transition-transform duration-700" 
                  />
                  {/* অপশনাল: যদি টাইটেল দেখাতে চান ইমেজের ওপর (বর্তমানে হাইড করা, ফ্যাশন ভাইবের জন্য ক্লিন রাখা হয়েছে) */}
                  {/* {banner.title && (
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <h2 className="text-white text-3xl font-bold uppercase tracking-widest drop-shadow-md">{banner.title}</h2>
                    </div>
                  )} */}
                </Link>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
};

export default DynamicBannerSlider;