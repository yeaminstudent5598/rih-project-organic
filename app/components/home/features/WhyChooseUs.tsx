// app/components/home/features/WhyChooseUs.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Leaf, Truck, Sparkles } from 'lucide-react';

const features = [
  {
    id: 1,
    icon: Sparkles,
    title: "Premium Quality",
    description: "Exclusive Saudi abayas and handpicked authentic Arabian dates.",
  },
  {
    id: 2,
    icon: Leaf,
    title: "100% Organic",
    description: "Pure, natural, and carefully sourced wellness products for your health.",
  },
  {
    id: 3,
    icon: Truck,
    title: "Fast Delivery",
    description: "Reliable, secure, and swift delivery service across all of Bangladesh.",
  },
  {
    id: 4,
    icon: ShieldCheck,
    title: "Trusted Service",
    description: "Committed to modesty, purity, and exceptional customer satisfaction.",
  }
];

const WhyChooseUs = () => {
  return (
    <section className="w-full py-16 md:py-24 bg-zinc-50 border-t border-zinc-100">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 uppercase tracking-widest">
            The Rihlaal Promise
          </h2>
          <div className="w-16 h-0.5 bg-emerald-800 mx-auto mt-4 mb-4"></div>
          <p className="text-sm text-zinc-500 uppercase tracking-widest font-medium max-w-xl mx-auto">
            Experience the finest blend of modest elegance and pure organic wellness.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {features.map((feature, index) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
              className="flex flex-col items-center text-center group"
            >
              {/* Icon Container */}
              <div className="w-16 h-16 mb-6 rounded-full bg-white flex items-center justify-center border border-zinc-200 shadow-sm group-hover:border-emerald-800 transition-colors duration-500">
                <feature.icon className="w-7 h-7 text-emerald-800" strokeWidth={1.5} />
              </div>

              {/* Text Content */}
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">
                {feature.title}
              </h3>
              <p className="text-sm text-zinc-500 leading-relaxed font-light">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default WhyChooseUs;