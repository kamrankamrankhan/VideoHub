'use client';

import React, { useEffect, useSyncExternalStore, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Share2, Eye, ThumbsUp, Calendar, User } from 'lucide-react';
import { YouTubeVideo } from '@/types/youtube';
import { useVideoStore } from '@/store/videoStore';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { VideoCard } from './VideoCard';
import { formatViewCount, formatPublishDate, formatDuration } from '@/lib/youtube';
import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  videoId: string;
  video: YouTubeVideo | null;
  relatedVideos: YouTubeVideo[];
  onClose: () => void;
  onVideoSelect: (videoId: string) => void;
}

// Custom hook for mounting state
function useMounted() {
  return useSyncExternalStore(
    useCallback(() => () => {}, []),
    () => true,
    () => false
  );
}

export function VideoPlayer({ videoId, video, relatedVideos, onClose, onVideoSelect }: VideoPlayerProps) {
  const { addFavorite, removeFavorite, isFavorite, addToRecentlyWatched } = useVideoStore();
  const mounted = useMounted();
  const favorite = video ? isFavorite(video.id) : false;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  useEffect(() => {
    if (video) {
      addToRecentlyWatched(video);
    }
  }, [video, addToRecentlyWatched]);

  const handleFavoriteClick = () => {
    if (!video) return;
    if (favorite) {
      removeFavorite(video.id);
    } else {
      addFavorite(video);
    }
  };

  const handleShare = async () => {
    if (navigator.share && video) {
      await navigator.share({
        title: video.title,
        text: video.description.slice(0, 100),
        url: window.location.href,
      });
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!mounted) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="fixed inset-0 md:inset-4 lg:inset-8 bg-background rounded-none md:rounded-2xl overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="h-full flex flex-col lg:flex-row">
            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-0">
              {/* Video Player */}
              <div className="relative aspect-video bg-black flex-shrink-0">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                  title={video?.title || 'Video Player'}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                
                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors z-10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Video Info */}
              <ScrollArea className="flex-1 p-4 md:p-6">
                {video ? (
                  <div className="space-y-4">
                    <h1 className="text-xl md:text-2xl font-bold">{video.title}</h1>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {video.viewCount ? formatViewCount(video.viewCount) : 'N/A'}
                      </span>
                      {video.likeCount && (
                        <span className="flex items-center gap-1">
                          <ThumbsUp className="w-4 h-4" />
                          {parseInt(video.likeCount).toLocaleString()} likes
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatPublishDate(video.publishedAt)}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant={favorite ? 'default' : 'outline'}
                        size="sm"
                        onClick={handleFavoriteClick}
                        className={cn(favorite && 'bg-red-500 hover:bg-red-600')}
                      >
                        <Heart
                          className="w-4 h-4 mr-2"
                          fill={favorite ? 'currentColor' : 'none'}
                        />
                        {favorite ? 'Saved' : 'Save'}
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleShare}>
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>
                    </div>

                    {/* Channel */}
                    <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-xl">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                        <User className="w-6 h-6 text-primary-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{video.channelTitle}</p>
                        <p className="text-sm text-muted-foreground">Channel</p>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="p-4 bg-muted/30 rounded-xl">
                      <h3 className="font-medium mb-2">Description</h3>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap line-clamp-6">
                        {video.description || 'No description available.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48">
                    <p className="text-muted-foreground">Loading video info...</p>
                  </div>
                )}
              </ScrollArea>
            </div>

            {/* Related Videos - Desktop */}
            <div className="hidden lg:block w-80 xl:w-96 border-l bg-muted/20">
              <ScrollArea className="h-full">
                <div className="p-4">
                  <h3 className="font-semibold mb-4">Related Videos</h3>
                  <div className="space-y-4">
                    {relatedVideos.map((v, i) => (
                      <div
                        key={v.id}
                        onClick={() => onVideoSelect(v.id)}
                        className="cursor-pointer"
                      >
                        <VideoCard video={v} index={i} showFavoriteButton={false} />
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollArea>
            </div>

            {/* Related Videos - Mobile */}
            <div className="lg:hidden border-t bg-muted/20 overflow-y-auto max-h-64">
              <div className="p-4">
                <h3 className="font-semibold mb-3">Related Videos</h3>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {relatedVideos.slice(0, 6).map((v, i) => (
                    <div
                      key={v.id}
                      onClick={() => onVideoSelect(v.id)}
                      className="flex-shrink-0 w-48 cursor-pointer"
                    >
                      <VideoCard video={v} index={i} showFavoriteButton={false} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
