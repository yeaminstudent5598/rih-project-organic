// app/components/home/testimonials/Testimonials.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: "Fatima S.",
    role: "Verified Buyer",
    rating: 5,
    text: "The premium Saudi abaya exceeded my expectations. The fabric is incredibly soft, breathable, and the stitching is flawless. Truly a luxurious experience.",
    product: "Premium Saudi Abaya"
  },
  {
    id: 2,
    name: "Ahmed R.",
    role: "Verified Buyer",
    rating: 5,
    text: "I've never tasted Ajwa dates this fresh and authentic in Bangladesh. The premium packaging was beautiful, making it a perfect gift for my family.",
    product: "Authentic Ajwa Dates"
  },
  {
    id: 3,
    name: "Nusrat M.",
    role: "Verified Buyer",
    rating: 5,
    text: "Their organic black seed oil is 100% pure. You can instantly tell they care about quality and authenticity. The delivery was also super fast!",
    product: "Organic Black Seed Oil"
  }
];

const Testimonials = () => {
  return (
    <section className="w-full py-16 md:py-24 bg-zinc-50 border-t border-zinc-100 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        
        {/* 🟢 Section Header */}
        <div className="text-center mb-16 md:mb-20">
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 uppercase tracking-widest">
            Words of Trust
          </h2>
          <div className="w-16 h-0.5 bg-emerald-800 mx-auto mt-4 mb-4"></div>
          <p className="text-sm text-zinc-500 uppercase tracking-widest font-medium max-w-xl mx-auto">
            What our beloved customers say about us
          </p>
        </div>

        {/* 🟢 Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.2, ease: "easeOut" }}
              className="relative bg-white p-8 md:p-10 border border-zinc-100 shadow-sm group hover:shadow-md transition-shadow duration-500 flex flex-col justify-between"
            >
              {/* Background Quote Icon for Premium Vibe */}
              <Quote className="absolute top-6 right-6 w-16 h-16 text-zinc-50 opacity-50 -z-0 rotate-180 transition-transform duration-700 group-hover:scale-110" />
              
              <div className="relative z-10">
                {/* Star Rating */}
                <div className="flex items-center gap-1 mb-6">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-emerald-800 text-emerald-800" />
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-sm text-zinc-600 leading-relaxed font-light italic mb-8">
                  "{testimonial.text}"
                </p>
              </div>

              {/* Customer Info */}
              <div className="relative z-10 border-t border-zinc-100 pt-6 mt-auto">
                <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-1">
                  {testimonial.name}
                </h4>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-medium">
                    {testimonial.role}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-semibold uppercase tracking-wider bg-emerald-50 px-2 py-1">
                    {testimonial.product}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Testimonials;