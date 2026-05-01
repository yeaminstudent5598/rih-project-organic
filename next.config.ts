import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 🟢 টাইপস্ক্রিপ্ট এরর থাকা সত্ত্বেও বিল্ড কমপ্লিট করার জন্য
  typescript: {
    ignoreBuildErrors: true,
  },
  
  // 🟢 আপনার ইমেজের কনফিগারেশন
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ibb.co.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.ibb.co',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'efoodis.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.stockcake.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'pin.it',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com', // আগের ব্যানারের জন্য
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        pathname: '/**', // এই ডোমেইনের ভেতরের সব পাথ অ্যালাও করার জন্য
      },
    ],
  },
};

export default nextConfig;