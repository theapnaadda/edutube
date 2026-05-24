import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, Share2, Award, Clock, Check } from 'lucide-react';
import { Video } from '../types';

interface YouTubePlayerProps {
  video: Video | null;
  onClose: () => void;
}

export default function YouTubePlayer({ video, onClose }: YouTubePlayerProps) {
  const [copied, setCopied] = useState(false);

  // Lock scroll when player is open
  useEffect(() => {
    if (video) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [video]);

  const handleCopyLink = () => {
    if (!video) return;
    navigator.clipboard.writeText(video.youtubeUrl || `https://www.youtube.com/watch?v=${video.videoId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {video && (
        <div id="youtube-player-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4">
          {/* Immersive backdrop */}
          <motion.div
            id="player-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />

          {/* Close button at top right */}
          <button
            id="player-close-btn-floating"
            onClick={onClose}
            className="absolute top-4 right-4 z-50 p-3 bg-black/80 border border-white/10 hover:bg-white/5 text-white/75 hover:text-white rounded-full transition-all hover:scale-105 active:scale-95"
            aria-label="Close Player"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Player Display Container */}
          <motion.div
            id="player-card"
            initial={{ y: 50, scale: 0.95, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 50, scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
            className="relative w-full max-w-5xl h-full md:h-auto overflow-y-auto md:overflow-hidden bg-[#0c0c0d] border border-white/5 md:rounded-2xl shadow-2xl flex flex-col z-10"
          >
            {/* Aspect ratio frame wrapper for perfect responsiveness */}
            <div className="relative w-full aspect-video bg-black">
              <iframe
                id="youtube-embed-iframe"
                src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=0`}
                title={video.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            </div>

            {/* Video metadata and information bar */}
            <div className="p-6 md:p-8 space-y-4 max-h-[40vh] md:max-h-auto overflow-y-auto bg-[#0a0a0a]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 rounded-md border border-indigo-500/20">
                  {video.category}
                </span>
                {video.isTrending && (
                  <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 rounded-md border border-amber-500/20 flex items-center gap-1">
                    <Play className="w-2.5 h-2.5 fill-amber-400 text-amber-400" /> Trending
                  </span>
                )}
                <span className="text-xs text-white/40 flex items-center gap-1 ml-auto font-mono">
                  <Clock className="w-3.5 h-3.5" /> {(video.views || 0).toLocaleString()} views
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <h2 id="player-title" className="text-lg md:text-xl font-bold text-white tracking-tight leading-tight flex-1">
                    {video.title}
                  </h2>
                  <button
                    onClick={handleCopyLink}
                    className={`shrink-0 px-4 py-2 border rounded-full transition-all flex items-center gap-2 text-xs font-semibold ${
                      copied 
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' 
                        : 'border-white/5 bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Link Copied
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" /> Copy Share Link
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center space-x-3 bg-white/[0.01] p-3 rounded-xl border border-white/5">
                  <div className="w-8 h-8 rounded-full premium-gradient flex items-center justify-center font-bold text-white text-xs shadow-md shadow-indigo-600/35">
                    {video.channelName.substring(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h4 id="player-channel" className="text-xs font-bold text-white">
                      {video.channelName}
                    </h4>
                    <p className="text-[10px] text-[#ffffff40]">Certified Educator Partner</p>
                  </div>
                </div>
              </div>

              {video.description && (
                <div className="pt-4 border-t border-white/5">
                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-white/40 mb-2 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-indigo-400" /> Description & Curriculum
                  </h5>
                  <p id="player-description" className="text-xs text-white/70 leading-relaxed font-sans max-h-24 overflow-y-auto">
                    {video.description}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
