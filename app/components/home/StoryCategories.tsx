// app/components/home/StoryCategories.tsx
'use client'; 

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'; 

interface Story {
  _id: string;
  name: string;
  href: string;
  imageUrl: string;
}

const StoryCategories = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 🟢 Fetch Stories from API
  useEffect(() => {
    const fetchStories = async () => {
      try {
        const res = await fetch('/api/v1/stories?isActive=true');
        const json = await res.json();
        if (json.success && json.data) {
          setStories(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch stories", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStories();
  }, []);

  const openModal = (index: number) => setSelectedStoryIndex(index);
  const closeModal = () => setSelectedStoryIndex(null);

  const goToNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedStoryIndex !== null) {
      setSelectedStoryIndex((prev) => (prev! + 1) % stories.length);
    }
  };

  const goToPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedStoryIndex !== null) {
      setSelectedStoryIndex((prev) => (prev! - 1 + stories.length) % stories.length);
    }
  };

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedStoryIndex === null) return;
      if (e.key === 'ArrowRight') goToNext();
      else if (e.key === 'ArrowLeft') goToPrev();
      else if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedStoryIndex, stories.length]);

  // Auto slide in modal
  useEffect(() => {
    if (selectedStoryIndex === null) return;
    const timer = setTimeout(() => {
      goToNext();
    }, 7000);
    return () => clearTimeout(timer);
  }, [selectedStoryIndex]);

  const mainProfile = {
    name: "Rihlaal Braka", 
    logo: "https://i.ibb.co/vxsq679p/Gemini-Generated-Image-deyncbdeyncbdeyn-removebg-preview.png"
  };

  if (isLoading) {
    return (
      <section className="w-full py-16 bg-zinc-50 border-t border-zinc-100 flex flex-col items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-300 mb-4" />
        <p className="text-xs uppercase tracking-widest text-zinc-400 font-medium">Loading Stories...</p>
      </section>
    );
  }

  if (stories.length === 0) return null;

  return (
    <section className="w-full py-12 md:py-20 bg-zinc-50 border-t border-zinc-100 overflow-hidden">
      {/* 🟢 Main Container with Proper Alignment */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        
        {/* 🟢 Centered Heading to match other sections */}
        <div className="text-center mb-10 md:mb-14">
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 uppercase tracking-widest">
            Browse by Story
          </h2>
          <div className="w-16 h-0.5 bg-emerald-800 mx-auto mt-4"></div>
        </div>
        
        {/* 🟢 Horizontal Scroll Area */}
        <motion.div 
          ref={scrollRef} 
          className="overflow-x-auto cursor-grab pb-4 pt-2 -mx-4 md:-mx-8 px-4 md:px-8"
          style={{ scrollbarWidth: 'none' }} 
        >
          <motion.div
            className="flex w-max gap-4 md:gap-6" 
            drag="x"
            dragConstraints={scrollRef}
            dragElastic={0.1}
          >
            {stories.map((story, index) => (
              <div 
                key={story._id}
                onClick={() => openModal(index)}
                className="flex-shrink-0 w-36 md:w-44 aspect-[9/16] rounded-xl overflow-hidden shadow-sm group relative cursor-pointer border border-zinc-200"
              >
                <Image 
                  src={story.imageUrl} 
                  alt={story.name} 
                  fill 
                  sizes="(max-width: 768px) 144px, 176px"
                  style={{ objectFit: 'cover' }} 
                  className="group-hover:scale-105 transition-transform duration-500" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                {/* Profile Icon */}
                <div className="absolute top-3 left-3 w-10 h-10 rounded-full border-2 border-emerald-800 overflow-hidden bg-white shadow-md">
                  <Image src={mainProfile.logo} alt="Logo" width={40} height={40} className="object-cover w-full h-full" />
                </div>
                
                {/* Story Title */}
                <div className="absolute bottom-4 left-3 right-3 text-center">
                  <h3 className="font-semibold text-white text-sm tracking-wide drop-shadow-md">{story.name}</h3>
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* 🟢 Story Viewer Modal */}
      <AnimatePresence>
        {selectedStoryIndex !== null && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/90 backdrop-blur-sm z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
            />

            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className="w-full sm:w-[400px] h-full max-h-[800px] aspect-[9/16] relative bg-zinc-950 overflow-hidden rounded-2xl shadow-2xl pointer-events-auto flex flex-col">
                
                {/* Timer Bar */}
                <div className="absolute top-2 left-2 right-2 h-1 bg-white/20 rounded-full z-30 overflow-hidden">
                  <motion.div 
                    className="h-full bg-white" 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 7, ease: 'linear' }}
                    key={selectedStoryIndex}
                  />
                </div>

                {/* Top Actions */}
                <div className="absolute top-6 left-4 right-4 z-30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-white overflow-hidden">
                      <Image src={mainProfile.logo} width={32} height={32} alt={mainProfile.name} className="object-cover w-full h-full" />
                    </div>
                    <span className="font-semibold text-white text-sm text-shadow-md">{mainProfile.name}</span>
                  </div>
                  <button onClick={closeModal} className="text-white hover:text-zinc-300 transition-colors bg-black/40 rounded-full p-1.5">
                    <X size={20} />
                  </button>
                </div>

                {/* Main Image */}
                <div className="relative flex-grow w-full h-full">
                  <Image
                    src={stories[selectedStoryIndex].imageUrl}
                    alt={stories[selectedStoryIndex].name}
                    fill
                    style={{ objectFit: 'cover' }}
                    className="z-10"
                    key={`img-${selectedStoryIndex}`}
                  />
                  <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  
                  {/* Left & Right Clickable Areas for Navigation */}
                  <div className="absolute inset-y-0 left-0 w-1/3 z-30 cursor-pointer" onClick={goToPrev}></div>
                  <div className="absolute inset-y-0 right-0 w-1/3 z-30 cursor-pointer" onClick={goToNext}></div>
                </div>

                {/* Bottom Content */}
                <div className="absolute bottom-6 left-6 right-6 z-40 flex flex-col items-center">
                  <h2 className="text-2xl font-bold text-white text-shadow-lg mb-5 text-center leading-tight">
                    {stories[selectedStoryIndex].name}
                  </h2>
                  <Link 
                    href={stories[selectedStoryIndex].href} 
                    className="w-full bg-emerald-800 hover:bg-emerald-700 text-white font-bold py-3.5 px-5 rounded uppercase tracking-widest text-sm text-center shadow-lg transition-colors"
                  >
                    Shop Now
                  </Link>
                </div>
              </div>

              {/* Desktop Side Arrows (Optional, hidden on mobile) */}
              <div className="hidden md:flex absolute inset-y-0 left-8 right-8 justify-between items-center z-40 pointer-events-none">
                <button onClick={goToPrev} className="pointer-events-auto text-white bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full p-4 transition-all">
                  <ChevronLeft size={32} />
                </button>
                <button onClick={goToNext} className="pointer-events-auto text-white bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full p-4 transition-all">
                  <ChevronRight size={32} />
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
};

export default StoryCategories;