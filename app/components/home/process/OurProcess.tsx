// app/components/home/process/OurProcess.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Globe, ShieldCheck, PackageOpen, Truck } from 'lucide-react';

const steps = [
  {
    id: 1,
    icon: Globe,
    title: "Ethical Sourcing",
    description: "We handpick the finest organic produce and source premium fabrics directly from trusted global artisans.",
  },
  {
    id: 2,
    icon: ShieldCheck,
    title: "Quality Assurance",
    description: "Every item undergoes rigorous checks to ensure absolute purity, authenticity, and flawless craftsmanship.",
  },
  {
    id: 3,
    icon: PackageOpen,
    title: "Premium Packaging",
    description: "Your order is elegantly packed to preserve freshness and deliver a luxurious unboxing experience.",
  },
  {
    id: 4,
    icon: Truck,
    title: "Swift Delivery",
    description: "We deliver your Rihlaal Braka experience securely and swiftly to your doorstep across Bangladesh.",
  }
];

const OurProcess = () => {
  return (
    <section className="w-full py-16 md:py-24 bg-white border-t border-zinc-100 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        
        {/* 🟢 Section Header */}
        <div className="text-center mb-16 md:mb-24">
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 uppercase tracking-widest">
            How We Work
          </h2>
          <div className="w-16 h-0.5 bg-emerald-800 mx-auto mt-4 mb-4"></div>
          <p className="text-sm text-zinc-500 uppercase tracking-widest font-medium max-w-xl mx-auto">
            From authentic origins directly to your doorstep
          </p>
        </div>

        {/* 🟢 Process Timeline */}
        <div className="relative">
          {/* Background Connecting Line (Desktop Only) */}
          <div className="hidden md:block absolute top-[45px] left-[10%] right-[10%] h-[1px] bg-zinc-200 z-0"></div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-6 relative z-10">
            {steps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: index * 0.15, ease: "easeOut" }}
                className="flex flex-col items-center text-center group"
              >
                {/* 🟢 Step Number & Icon */}
                <div className="relative w-24 h-24 mb-6 flex items-center justify-center rounded-full bg-white border border-zinc-200 shadow-sm group-hover:border-emerald-800 transition-all duration-500 group-hover:shadow-md">
                  <step.icon className="w-8 h-8 text-zinc-400 group-hover:text-emerald-800 transition-colors duration-500" strokeWidth={1.5} />
                  
                  {/* Step Number Badge */}
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-zinc-900 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-sm">
                    {step.id}
                  </div>
                </div>

                {/* 🟢 Content */}
                <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed font-light px-2">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default OurProcess;