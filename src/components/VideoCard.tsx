import React from 'react';
import { motion } from 'motion/react';
import { Play, Eye, Calendar, Sparkles, Trash2, Bookmark, Flame } from 'lucide-react';
import { Video } from '../types';

interface VideoCardProps {
  key?: string;
  video: Video;
  onWatchNow: (video: Video) => void;
  onDeleteClick?: (video: Video) => void; // Provided if the admin is logged in
  isFavorite?: boolean;
  onToggleFavorite?: (video: Video) => void;
  isAdmin?: boolean;
  onChannelClick?: (channelName: string) => void;
}

export default function VideoCard({
  video,
  onWatchNow,
  onDeleteClick,
  isFavorite = false,
  onToggleFavorite,
  isAdmin = false,
  onChannelClick
}: VideoCardProps) {
  
  // YouTube Thumbnail Generator
  const getThumbnailUrl = (id: string) => {
    return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  };

  return (
    <motion.div
      id={`video-card-${video.id}`}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -8, scale: 1.01 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="group relative flex flex-col w-full h-full bg-[#09090b] border border-white/10 hover:border-indigo-500/30 rounded-2xl overflow-hidden shadow-2xl transition-all text-left p-1.5 font-sans"
    >
      {/* Thumbnail Aspect frame */}
      <div className="relative w-full aspect-video bg-[#111112] overflow-hidden cursor-pointer rounded-xl" onClick={() => onWatchNow(video)}>
        {/* Lazy loaded thumbnail image */}
        <img
          id={`thumbnail-img-${video.id}`}
          src={getThumbnailUrl(video.videoId)}
          alt={video.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover transform scale-100 group-hover:scale-[1.05] transition-transform duration-700"
        />

        {/* Black gradient overlay inside card */}
        <div className="absolute inset-0 thumbnail-overlay pointer-events-none" />

        {/* Play Icon floating overlay on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-350 bg-black/50 backdrop-blur-[2px]">
          <div className="flex items-center justify-center w-14 h-14 bg-indigo-600 text-white rounded-full shadow-2xl scale-90 group-hover:scale-100 transition-all duration-300">
            <Play className="w-6 h-6 fill-white ml-0.5" />
          </div>
        </div>

        {/* Category chip on top-left of thumbnail */}
        <div className="absolute top-4 left-4 z-10">
          <span className="px-3 py-1 text-xs font-extrabold tracking-widest text-white uppercase rounded-lg bg-black/85 border border-white/10 shadow-md">
            {video.category}
          </span>
        </div>

        {/* Views statistic on bottom-right of thumbnail */}
        <div className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-black/85 text-xs font-mono font-bold text-white/80 flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-white/60" />
          <span>{(video.views || 0).toLocaleString()} views</span>
        </div>

        {/* Custom triggers on top-right (Delete for admins, Favourites for students) */}
        {/* Made fully visible on mobile using opacity-100 and reveal on desktop using md:opacity-0 md:group-hover:opacity-100 */}
        <div className="absolute top-3 right-3 z-10 flex space-x-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
          {onToggleFavorite && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(video);
              }}
              title={isFavorite ? "Remove bookmark" : "Save bookmark"}
              className={`p-2.5 rounded-lg backdrop-blur-md border border-white/15 transition-all shadow-lg hover:scale-110 active:scale-95 ${
                isFavorite 
                  ? 'bg-indigo-600 text-white border-indigo-400' 
                  : 'bg-black/80 text-white/80 hover:text-white hover:bg-[#1a1a1c]/95'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}

          {onDeleteClick && (
            <button
              id={`delete-btn-${video.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onDeleteClick(video);
              }}
              title="Delete video from database"
              className="p-2.5 bg-red-500/20 border border-red-500/30 text-red-400 hover:text-white hover:bg-red-500/40 rounded-lg transition-colors shadow-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Meta properties space under Thumbnail */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div className="space-y-3">
          {/* Channel Name */}
          <div 
            onClick={() => onChannelClick && onChannelClick(video.channelName)}
            className={`flex items-center space-x-2 text-sm text-white/50 group/channel ${onChannelClick ? 'cursor-pointer hover:text-indigo-400' : ''} select-none`}
            title={onChannelClick ? `Show more lectures by ${video.channelName}` : undefined}
          >
            <div className="w-6 h-6 rounded-full premium-gradient text-white text-[11px] font-black flex items-center justify-center shadow-inner group-hover/channel:scale-110 group-hover/channel:ring-2 group-hover/channel:ring-indigo-500/50 transition-all duration-300">
              {video.channelName.substring(0, 1).toUpperCase()}
            </div>
            <p className="font-bold truncate leading-none pt-0.5 group-hover/channel:underline decoration-indigo-500/50 decoration-2 underline-offset-2 transition-all">{video.channelName}</p>
            {video.isTrending && isAdmin && (
              <span className="ml-auto bg-gradient-to-r from-red-500/20 to-amber-500/20 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[9px] uppercase tracking-widest text-[#fcd34d] font-black flex items-center gap-0.5 shadow-[0_0_12px_rgba(245,158,11,0.2)] animate-pulse">
                <Flame className="w-3 h-3 text-amber-400 fill-amber-400 animate-bounce" /> Hot Admin
              </span>
            )}
          </div>

          {/* Title */}
          <h3
            id={`video-title-${video.id}`}
            onClick={() => onWatchNow(video)}
            className="text-white font-bold tracking-tight text-[15px] sm:text-base md:text-md line-clamp-2 leading-snug hover:text-indigo-400 transition-colors cursor-pointer font-sans"
          >
            {video.title}
          </h3>
        </div>

        {/* Description Snippet & CTA buttons */}
        <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between">
          <button
            id={`watch-now-btn-${video.id}`}
            onClick={() => onWatchNow(video)}
            className="text-xs sm:text-sm font-black text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest flex items-center space-x-1.5 hover:underline"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Watch Now</span>
          </button>
          
          <span className="text-xs text-white/45 font-mono font-semibold">
            {video.createdAt?.seconds 
              ? new Date(video.createdAt.seconds * 1000).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})
              : 'Recent'
            }
          </span>
        </div>
      </div>
    </motion.div>
  );
}
