export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
  channelId: string;
  publishedAt: string;
  viewCount?: string;
  likeCount?: string;
  duration?: string;
}

export interface YouTubeSearchResponse {
  kind: string;
  etag: string;
  nextPageToken?: string;
  prevPageToken?: string;
  pageInfo: {
    totalResults: number;
    resultsPerPage: number;
  };
  items: YouTubeSearchItem[];
}

export interface YouTubeSearchItem {
  kind: string;
  etag: string;
  id: {
    kind: string;
    videoId: string;
    channelId?: string;
    playlistId?: string;
  };
  snippet: {
    publishedAt: string;
    channelId: string;
    title: string;
    description: string;
    thumbnails: {
      default: { url: string; width: number; height: number };
      medium: { url: string; width: number; height: number };
      high: { url: string; width: number; height: number };
      standard?: { url: string; width: number; height: number };
      maxres?: { url: string; width: number; height: number };
    };
    channelTitle: string;
    liveBroadcastContent: string;
    publishTime: string;
  };
  statistics?: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
  contentDetails?: {
    duration: string;
    definition: string;
  };
}

export interface VideoStatisticsResponse {
  kind: string;
  etag: string;
  items: {
    kind: string;
    etag: string;
    id: string;
    statistics: {
      viewCount: string;
      likeCount: string;
      commentCount: string;
    };
    contentDetails: {
      duration: string;
      definition: string;
    };
  }[];
}

export type VideoCategory = 'movies' | 'sports' | 'entertainment' | 'war' | 'games' | 'news';

export interface CategoryConfig {
  id: VideoCategory;
  label: string;
  query: string;
  icon: string;
  color: string;
}

export const CATEGORIES: CategoryConfig[] = [
  { id: 'movies', label: 'Movies', query: 'latest movie trailers', icon: 'Film', color: 'from-purple-500 to-pink-500' },
  { id: 'sports', label: 'Sports', query: 'sports highlights', icon: 'Trophy', color: 'from-green-500 to-emerald-500' },
  { id: 'entertainment', label: 'Entertainment', query: 'celebrity news', icon: 'Star', color: 'from-yellow-500 to-orange-500' },
  { id: 'war', label: 'War', query: 'military documentaries', icon: 'Shield', color: 'from-red-500 to-rose-500' },
  { id: 'games', label: 'Games', query: 'gaming highlights', icon: 'Gamepad2', color: 'from-blue-500 to-cyan-500' },
  { id: 'news', label: 'News', query: 'latest world news', icon: 'Newspaper', color: 'from-slate-500 to-gray-500' },
];

export const getCategoryConfig = (category: VideoCategory): CategoryConfig => {
  return CATEGORIES.find(c => c.id === category) || CATEGORIES[0];
};
