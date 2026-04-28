'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { YouTubeVideo } from '@/types/youtube';
import { VideoCard } from './VideoCard';
import { VideoCardSkeletonGrid } from './VideoCardSkeleton';

interface VideoGridProps {
  videos: YouTubeVideo[];
  isLoading?: boolean;
  emptyMessage?: string;
}

export function VideoGrid({ videos, isLoading, emptyMessage = 'No videos found' }: VideoGridProps) {
  if (isLoading) {
    return <VideoCardSkeletonGrid count={12} />;
  }

  if (!videos || videos.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-16 text-center"
      >
        <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
          <svg
            className="w-12 h-12 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="text-muted-foreground text-lg">{emptyMessage}</p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
      {videos.map((video, index) => (
        <VideoCard key={video.id} video={video} index={index} />
      ))}
    </div>
  );
}
