import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { YouTubeVideo } from '@/types/youtube';

interface VideoState {
  favorites: YouTubeVideo[];
  recentlyWatched: YouTubeVideo[];
  searchHistory: string[];
  addFavorite: (video: YouTubeVideo) => void;
  removeFavorite: (videoId: string) => void;
  isFavorite: (videoId: string) => boolean;
  addToRecentlyWatched: (video: YouTubeVideo) => void;
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
}

export const useVideoStore = create<VideoState>()(
  persist(
    (set, get) => ({
      favorites: [],
      recentlyWatched: [],
      searchHistory: [],

      addFavorite: (video) => {
        const { favorites } = get();
        if (!favorites.find((v) => v.id === video.id)) {
          set({ favorites: [video, ...favorites] });
        }
      },

      removeFavorite: (videoId) => {
        const { favorites } = get();
        set({ favorites: favorites.filter((v) => v.id !== videoId) });
      },

      isFavorite: (videoId) => {
        const { favorites } = get();
        return favorites.some((v) => v.id === videoId);
      },

      addToRecentlyWatched: (video) => {
        const { recentlyWatched } = get();
        const filtered = recentlyWatched.filter((v) => v.id !== video.id);
        set({ recentlyWatched: [video, ...filtered].slice(0, 20) });
      },

      addSearchHistory: (query) => {
        const { searchHistory } = get();
        const filtered = searchHistory.filter((q) => q !== query);
        set({ searchHistory: [query, ...filtered].slice(0, 10) });
      },

      clearSearchHistory: () => {
        set({ searchHistory: [] });
      },
    }),
    {
      name: 'videohub-storage',
    }
  )
);
