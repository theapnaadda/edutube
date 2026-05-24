import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Sparkles } from 'lucide-react';
import { Video } from '../types';

interface HeroBannerProps {
  trendingVideos: Video[];
  onPlay: (video: Video) => void;
}

export default function HeroBanner({
  trendingVideos,
  onPlay
}: HeroBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const activeVideos = trendingVideos && trendingVideos.length > 0 ? trendingVideos : [];

  // Slideshow interval timer
  useEffect(() => {
    if (activeVideos.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeVideos.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [activeVideos]);

  const currentVideo = activeVideos[currentIndex];

  const getBigThumbnail = (id: string) => {
    return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
  };

  return (
    <div 
      id="hero-banner-spotlight" 
      className="relative w-full h-[280px] sm:h-[380px] md:h-[420px] rounded-[24px] overflow-hidden bg-gradient-to-b from-[#0a0a0c] to-[#040406] border border-white/5 group mb-8 select-none shadow-2xl"
    >
      {/* Background Slideshow Layer - Enhanced Visibility */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="wait">
          {currentVideo && (
            <motion.div
              key={currentVideo.id}
              initial={{ opacity: 0, scale: 1.08, filter: 'blur(4px) saturate(40%)' }}
              animate={{ opacity: 0.38, scale: 1, filter: 'blur(0px) saturate(100%)' }}
              exit={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
              transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
              className="absolute inset-0 w-full h-full"
            >
              <img
                id={`hero-background-slide-${currentVideo.id}`}
                src={getBigThumbnail(currentVideo.videoId)}
                alt={currentVideo.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center contrast-125 brightness-95"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${currentVideo.videoId}/hqdefault.jpg`;
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tactical Dark Gradients to elevate text contrasts */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#040406] via-[#040406]/60 to-[#040406]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040406] via-transparent to-transparent" />
        
        {/* Modern grid overlay pattern */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:20px_20px]" />
        
        {/* Ambient glowing purple light behind title */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] bg-indigo-500/15 rounded-full blur-[100px] pointer-events-none" />
      </div>

      {/* Content Overlay */}
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center p-4 sm:p-8 md:p-12">
        <div className="space-y-4 max-w-2xl">
          
          {/* Subtle Glowing Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[9px] sm:text-[10px] font-mono font-bold tracking-widest uppercase"
          >
            <Sparkles className="w-3 h-3 text-indigo-400 animate-pulse" />
            <span>Developed by Velvet Shadow</span>
          </motion.div>

          {/* Self-Constructing Title Animation with glow */}
          <div className="flex justify-center items-center py-1">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-sans font-black tracking-widest uppercase bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent flex items-center justify-center filter drop-shadow-[0_0_15px_rgba(99,102,241,0.25)]">
              {"EDUTUBE".split("").map((char, index) => (
                <motion.span
                  key={index}
                  initial={{ opacity: 0, scale: 0.3, y: 30, rotate: -15 }}
                  animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: index * 0.08,
                    ease: [0.34, 1.56, 0.64, 1]
                  }}
                  whileHover={{ 
                    scale: 1.2, 
                    color: '#818cf8',
                    transition: { duration: 0.2 }
                  }}
                  className="inline-block cursor-default select-none mx-0.5"
                >
                  {char}
                </motion.span>
              ))}
            </h1>
          </div>

          {/* Tagline - Very short, memorable, professional */}
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-xs sm:text-sm md:text-base text-white/80 max-w-lg mx-auto leading-relaxed font-sans font-medium"
          >
            Stream curated, distraction-free academic lectures and lecture courses anytime. Structured directly to simplify standard board and entrance preparation.
          </motion.p>

          {/* Live Action button to play the active slide item */}
          {currentVideo && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="pt-2"
            >
              <button
                onClick={() => onPlay(currentVideo)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white text-[#09090b] hover:bg-[#818cf8] hover:text-white text-[11px] font-bold uppercase tracking-widest transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg shadow-black/80 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Stream Featured Lesson</span>
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Slide Indicators inside Hero Spotlight */}
      {activeVideos.length > 1 && (
        <div id="hero-banner-dots" className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 bg-[#040406]/60 px-3 py-1.5 rounded-full border border-white/5 backdrop-blur-sm">
          {activeVideos.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1 cursor-pointer rounded-full transition-all duration-300 ${
                currentIndex === idx ? 'w-5 bg-indigo-400' : 'w-1 bg-white/20 hover:bg-white/40'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
