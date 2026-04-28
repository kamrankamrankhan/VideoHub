'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Film, Trophy, Star, Shield, Gamepad2, Newspaper, Heart, TrendingUp, Search, X } from 'lucide-react';
import { YouTubeVideo, CATEGORIES, VideoCategory, getCategoryConfig } from '@/types/youtube';
import { CategorySection } from '@/components/video/CategorySection';
import { VideoGrid } from '@/components/video/VideoGrid';
import { VideoPlayer } from '@/components/video/VideoPlayer';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { VideoCardSkeletonGrid } from '@/components/video/VideoCardSkeleton';
import { Button } from '@/components/ui/button';
import { useVideoStore } from '@/store/videoStore';

// Category icons
const categoryIcons: Record<VideoCategory, React.ReactNode> = {
  movies: <Film className="w-6 h-6" />,
  sports: <Trophy className="w-6 h-6" />,
  entertainment: <Star className="w-6 h-6" />,
  war: <Shield className="w-6 h-6" />,
  games: <Gamepad2 className="w-6 h-6" />,
  news: <Newspaper className="w-6 h-6" />,
};

// Fetch videos from API
async function fetchVideos(category?: VideoCategory, search?: string): Promise<YouTubeVideo[]> {
  try {
    let url = '/api/videos?';
    if (category) {
      url += `category=${category}`;
    } else if (search) {
      url = `/api/search?q=${encodeURIComponent(search)}`;
    } else {
      url += 'q=trending videos';
    }

    const response = await fetch(url);
    const data = await response.json();
    return data.videos || [];
  } catch (error) {
    console.error('Error fetching videos:', error);
    return [];
  }
}

// Fetch video by ID
async function fetchVideoById(videoId: string): Promise<{ video: YouTubeVideo | null; relatedVideos: YouTubeVideo[] }> {
  try {
    const response = await fetch(`/api/videos/${videoId}?related=true`);
    const data = await response.json();
    return {
      video: data.video || null,
      relatedVideos: data.relatedVideos || [],
    };
  } catch (error) {
    console.error('Error fetching video:', error);
    return { video: null, relatedVideos: [] };
  }
}

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { favorites, recentlyWatched } = useVideoStore();

  // State
  const [trendingVideos, setTrendingVideos] = useState<YouTubeVideo[]>([]);
  const [categoryVideos, setCategoryVideos] = useState<Record<VideoCategory, YouTubeVideo[]>>({} as Record<VideoCategory, YouTubeVideo[]>);
  const [currentCategoryVideos, setCurrentCategoryVideos] = useState<YouTubeVideo[]>([]);
  const [searchResults, setSearchResults] = useState<YouTubeVideo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentVideo, setCurrentVideo] = useState<YouTubeVideo | null>(null);
  const [relatedVideos, setRelatedVideos] = useState<YouTubeVideo[]>([]);
  const [isVideoLoading, setIsVideoLoading] = useState(false);

  // URL params
  const activeCategory = searchParams.get('category') as VideoCategory | null;
  const searchQuery = searchParams.get('search');
  const videoId = searchParams.get('video');
  const showFavorites = searchParams.get('favorites') === 'true';

  // Fetch initial data
  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true);
      try {
        // Fetch trending videos
        const trending = await fetchVideos();
        setTrendingVideos(trending);

        // Fetch videos for each category (limited to 6 each)
        const categoryData: Record<VideoCategory, YouTubeVideo[]> = {} as Record<VideoCategory, YouTubeVideo[]>;
        await Promise.all(
          CATEGORIES.map(async (cat) => {
            const videos = await fetchVideos(cat.id);
            categoryData[cat.id] = videos;
          })
        );
        setCategoryVideos(categoryData);
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadInitialData();
  }, []);

  // Fetch category videos when category changes
  useEffect(() => {
    if (activeCategory && !searchQuery && !showFavorites) {
      async function loadCategoryVideos() {
        setIsLoading(true);
        const videos = await fetchVideos(activeCategory);
        setCurrentCategoryVideos(videos);
        setIsLoading(false);
      }
      loadCategoryVideos();
    }
  }, [activeCategory, searchQuery, showFavorites]);

  // Fetch search results
  useEffect(() => {
    if (searchQuery) {
      async function loadSearchResults() {
        setIsLoading(true);
        const videos = await fetchVideos(undefined, searchQuery);
        setSearchResults(videos);
        setIsLoading(false);
      }
      loadSearchResults();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  // Fetch video for player
  useEffect(() => {
    if (videoId) {
      async function loadVideo() {
        setIsVideoLoading(true);
        const { video, relatedVideos } = await fetchVideoById(videoId);
        setCurrentVideo(video);
        setRelatedVideos(relatedVideos);
        setIsVideoLoading(false);
      }
      loadVideo();
    } else {
      setCurrentVideo(null);
      setRelatedVideos([]);
    }
  }, [videoId]);

  // Handlers
  const handleVideoSelect = useCallback((newVideoId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('video', newVideoId);
    router.push(`/?${params.toString()}`);
  }, [router, searchParams]);

  const handleCloseVideo = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('video');
    const newUrl = params.toString() ? `/?${params.toString()}` : '/';
    router.push(newUrl);
  }, [router, searchParams]);

  const clearFilters = useCallback(() => {
    router.push('/');
  }, [router]);

  // Render content based on current view
  const renderContent = () => {
    // Show favorites
    if (showFavorites) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Heart className="w-6 h-6 text-red-500" />
              Your Favorites
            </h2>
            <Button variant="ghost" onClick={clearFilters}>
              <X className="w-4 h-4 mr-2" />
              Clear
            </Button>
          </div>
          {favorites.length > 0 ? (
            <VideoGrid videos={favorites} />
          ) : (
            <div className="text-center py-16">
              <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-medium mb-2">No favorites yet</h3>
              <p className="text-muted-foreground">
                Start adding videos to your favorites by clicking the heart icon
              </p>
            </div>
          )}
        </motion.div>
      );
    }

    // Show search results
    if (searchQuery) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Search className="w-6 h-6" />
              Search Results for "{searchQuery}"
            </h2>
            <Button variant="ghost" onClick={clearFilters}>
              <X className="w-4 h-4 mr-2" />
              Clear
            </Button>
          </div>
          {isLoading ? (
            <VideoCardSkeletonGrid count={12} />
          ) : (
            <VideoGrid
              videos={searchResults}
              emptyMessage={`No videos found for "${searchQuery}"`}
            />
          )}
        </motion.div>
      );
    }

    // Show single category
    if (activeCategory) {
      const categoryConfig = getCategoryConfig(activeCategory);
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className={`text-2xl font-bold flex items-center gap-2 bg-gradient-to-r ${categoryConfig.color} bg-clip-text text-transparent`}>
              {categoryIcons[activeCategory]}
              <span className="bg-gradient-to-r text-transparent bg-clip-text">{categoryConfig.label}</span>
            </h2>
            <Button variant="ghost" onClick={clearFilters}>
              <X className="w-4 h-4 mr-2" />
              View All
            </Button>
          </div>
          {isLoading ? (
            <VideoCardSkeletonGrid count={12} />
          ) : (
            <VideoGrid videos={currentCategoryVideos} />
          )}
        </motion.div>
      );
    }

    // Show homepage with trending and categories
    return (
      <div className="space-y-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Discover <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">Amazing</span> Videos
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Explore trending content across Movies, Sports, Entertainment, Games, and more
          </p>
        </motion.div>

        {/* Trending Section */}
        <CategorySection
          title="Trending Now"
          videos={trendingVideos}
          isLoading={isLoading}
          gradient="from-red-500 to-orange-500"
        />

        {/* Category Sections */}
        {CATEGORIES.map((category) => (
          <CategorySection
            key={category.id}
            title={category.label}
            videos={categoryVideos[category.id] || []}
            isLoading={isLoading}
            gradient={category.color}
          />
        ))}

        {/* Recently Watched */}
        {recentlyWatched.length > 0 && (
          <CategorySection
            title="Recently Watched"
            videos={recentlyWatched.slice(0, 6)}
            gradient="from-gray-500 to-slate-500"
          />
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6">
        {renderContent()}
      </main>
      <Footer />

      {/* Video Player Modal */}
      {videoId && (
        <VideoPlayer
          videoId={videoId}
          video={currentVideo}
          relatedVideos={relatedVideos}
          onClose={handleCloseVideo}
          onVideoSelect={handleVideoSelect}
        />
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col">
        <div className="h-16 border-b bg-background/95" />
        <main className="flex-1 container mx-auto px-4 py-6">
          <VideoCardSkeletonGrid count={12} />
        </main>
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
