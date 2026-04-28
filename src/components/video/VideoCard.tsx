'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Play, Clock, Eye } from 'lucide-react';
import { YouTubeVideo } from '@/types/youtube';
import { formatViewCount, formatPublishDate, formatDuration } from '@/lib/youtube';
import { useVideoStore } from '@/store/videoStore';
import { cn } from '@/lib/utils';

interface VideoCardProps {
  video: YouTubeVideo;
  showFavoriteButton?: boolean;
  index?: number;
}

export function VideoCard({ video, showFavoriteButton = true, index = 0 }: VideoCardProps) {
  const { addFavorite, removeFavorite, isFavorite } = useVideoStore();
  const favorite = isFavorite(video.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (favorite) {
      removeFavorite(video.id);
    } else {
      addFavorite(video);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group relative"
    >
      <Link href={`/?video=${video.id}`}>
        <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
          <Image
            src={video.thumbnail}
            alt={video.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          
          {/* Duration badge */}
          {video.duration && (
            <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-medium">
              {formatDuration(video.duration)}
            </div>
          )}

          {/* Play overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity transform scale-75 group-hover:scale-100">
              <Play className="w-5 h-5 text-gray-900 ml-0.5" fill="currentColor" />
            </div>
          </div>

          {/* Favorite button */}
          {showFavoriteButton && (
            <button
              onClick={handleFavoriteClick}
              className={cn(
                "absolute top-2 right-2 p-2 rounded-full transition-all",
                favorite
                  ? "bg-red-500 text-white"
                  : "bg-black/50 text-white opacity-0 group-hover:opacity-100"
              )}
            >
              <Heart
                className="w-4 h-4"
                fill={favorite ? "currentColor" : "none"}
              />
            </button>
          )}
        </div>

        <div className="mt-3 space-y-1">
          <h3 className="font-medium text-sm line-clamp-2 text-foreground group-hover:text-primary transition-colors">
            {video.title}
          </h3>
          <p className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            {video.channelTitle}
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {video.viewCount && (
              <>
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {formatViewCount(video.viewCount)}
                </span>
                <span>•</span>
              </>
            )}
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatPublishDate(video.publishedAt)}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
