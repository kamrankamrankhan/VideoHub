import { YouTubeVideo, YouTubeSearchItem, YouTubeSearchResponse, VideoStatisticsResponse } from '@/types/youtube';

const API_KEY = process.env.YOUTUBE_API_KEY;
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

// Demo data for when API key is not configured
const getDemoVideos = (query: string): YouTubeVideo[] => {
  const demoVideos: YouTubeVideo[] = [
    {
      id: 'dQw4w9WgXcQ',
      title: `${query} - Amazing Content Video`,
      description: 'This is a demo video placeholder. Add your YouTube API key to see real content.',
      thumbnail: 'https://picsum.photos/seed/1/640/360',
      channelTitle: 'VideoHub Demo',
      channelId: 'UCdemo',
      publishedAt: new Date().toISOString(),
      viewCount: '1000000',
      likeCount: '50000',
      duration: 'PT10M30S',
    },
    {
      id: 'jNQXAC9IVRw',
      title: `${query} - Top Trending Now`,
      description: 'Demo placeholder video for demonstration purposes.',
      thumbnail: 'https://picsum.photos/seed/2/640/360',
      channelTitle: 'Demo Channel',
      channelId: 'UCdemo2',
      publishedAt: new Date(Date.now() - 86400000).toISOString(),
      viewCount: '500000',
      likeCount: '25000',
      duration: 'PT5M45S',
    },
    {
      id: '9bZkp7q19f0',
      title: `${query} - Must Watch Video`,
      description: 'Another demo video placeholder.',
      thumbnail: 'https://picsum.photos/seed/3/640/360',
      channelTitle: 'Trending Videos',
      channelId: 'UCdemo3',
      publishedAt: new Date(Date.now() - 172800000).toISOString(),
      viewCount: '750000',
      likeCount: '35000',
      duration: 'PT8M15S',
    },
    {
      id: 'kJQP7kiw5Fk',
      title: `${query} - Viral Content`,
      description: 'Demo video for testing purposes.',
      thumbnail: 'https://picsum.photos/seed/4/640/360',
      channelTitle: 'Viral Hub',
      channelId: 'UCdemo4',
      publishedAt: new Date(Date.now() - 259200000).toISOString(),
      viewCount: '2000000',
      likeCount: '100000',
      duration: 'PT12M00S',
    },
    {
      id: 'RgKAFK5djSk',
      title: `${query} - Best Of Collection`,
      description: 'Demo placeholder for best content.',
      thumbnail: 'https://picsum.photos/seed/5/640/360',
      channelTitle: 'Best Videos',
      channelId: 'UCdemo5',
      publishedAt: new Date(Date.now() - 345600000).toISOString(),
      viewCount: '1500000',
      likeCount: '75000',
      duration: 'PT15M30S',
    },
    {
      id: 'fJ9rUzIMcZQ',
      title: `${query} - Featured Video`,
      description: 'Featured demo video placeholder.',
      thumbnail: 'https://picsum.photos/seed/6/640/360',
      channelTitle: 'Featured Content',
      channelId: 'UCdemo6',
      publishedAt: new Date(Date.now() - 432000000).toISOString(),
      viewCount: '3000000',
      likeCount: '150000',
      duration: 'PT20M00S',
    },
  ];
  return demoVideos;
};

export async function searchVideos(
  query: string,
  maxResults: number = 12,
  pageToken?: string
): Promise<{ videos: YouTubeVideo[]; nextPageToken?: string }> {
  // Check if API key is configured
  if (!API_KEY || API_KEY === 'AIzaSyDemoKeyReplaceWithRealKey') {
    console.log('YouTube API key not configured, returning demo data');
    return { videos: getDemoVideos(query) };
  }

  try {
    // Search for videos
    const searchUrl = new URL(`${BASE_URL}/search`);
    searchUrl.searchParams.set('part', 'snippet');
    searchUrl.searchParams.set('q', query);
    searchUrl.searchParams.set('type', 'video');
    searchUrl.searchParams.set('maxResults', maxResults.toString());
    searchUrl.searchParams.set('key', API_KEY);
    if (pageToken) {
      searchUrl.searchParams.set('pageToken', pageToken);
    }

    const searchResponse = await fetch(searchUrl.toString(), {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!searchResponse.ok) {
      throw new Error(`YouTube API error: ${searchResponse.status}`);
    }

    const searchData: YouTubeSearchResponse = await searchResponse.json();

    if (!searchData.items || searchData.items.length === 0) {
      return { videos: [] };
    }

    // Get video IDs for statistics
    const videoIds = searchData.items
      .filter(item => item.id.videoId)
      .map(item => item.id.videoId)
      .join(',');

    // Fetch video statistics and content details
    const statsUrl = new URL(`${BASE_URL}/videos`);
    statsUrl.searchParams.set('part', 'statistics,contentDetails');
    statsUrl.searchParams.set('id', videoIds);
    statsUrl.searchParams.set('key', API_KEY);

    const statsResponse = await fetch(statsUrl.toString(), {
      next: { revalidate: 3600 },
    });

    let statsMap: Record<string, { viewCount: string; likeCount: string; duration: string }> = {};
    
    if (statsResponse.ok) {
      const statsData: VideoStatisticsResponse = await statsResponse.json();
      statsMap = statsData.items.reduce((acc, item) => {
        acc[item.id] = {
          viewCount: item.statistics.viewCount,
          likeCount: item.statistics.likeCount,
          duration: item.contentDetails.duration,
        };
        return acc;
      }, {} as Record<string, { viewCount: string; likeCount: string; duration: string }>);
    }

    // Transform the data
    const videos: YouTubeVideo[] = searchData.items
      .filter(item => item.id.videoId)
      .map(item => ({
        id: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnail: item.snippet.thumbnails.high?.url || 
                   item.snippet.thumbnails.medium?.url || 
                   item.snippet.thumbnails.default.url,
        channelTitle: item.snippet.channelTitle,
        channelId: item.snippet.channelId,
        publishedAt: item.snippet.publishedAt,
        viewCount: statsMap[item.id.videoId]?.viewCount,
        likeCount: statsMap[item.id.videoId]?.likeCount,
        duration: statsMap[item.id.videoId]?.duration,
      }));

    return {
      videos,
      nextPageToken: searchData.nextPageToken,
    };
  } catch (error) {
    console.error('Error fetching YouTube videos:', error);
    return { videos: getDemoVideos(query) };
  }
}

export async function getVideoById(videoId: string): Promise<YouTubeVideo | null> {
  if (!API_KEY || API_KEY === 'AIzaSyDemoKeyReplaceWithRealKey') {
    const demoVideos = getDemoVideos('video');
    return demoVideos.find(v => v.id === videoId) || demoVideos[0];
  }

  try {
    const url = new URL(`${BASE_URL}/videos`);
    url.searchParams.set('part', 'snippet,statistics,contentDetails');
    url.searchParams.set('id', videoId);
    url.searchParams.set('key', API_KEY);

    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      return null;
    }

    const item = data.items[0];
    return {
      id: item.id,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.high?.url || 
                 item.snippet.thumbnails.medium?.url || 
                 item.snippet.thumbnails.default.url,
      channelTitle: item.snippet.channelTitle,
      channelId: item.snippet.channelId,
      publishedAt: item.snippet.publishedAt,
      viewCount: item.statistics?.viewCount,
      likeCount: item.statistics?.likeCount,
      duration: item.contentDetails?.duration,
    };
  } catch (error) {
    console.error('Error fetching video by ID:', error);
    return null;
  }
}

export async function getRelatedVideos(
  videoId: string,
  maxResults: number = 8
): Promise<YouTubeVideo[]> {
  if (!API_KEY || API_KEY === 'AIzaSyDemoKeyReplaceWithRealKey') {
    return getDemoVideos('related');
  }

  try {
    // First get the video to find related content
    const video = await getVideoById(videoId);
    if (!video) {
      return [];
    }

    // Search for related videos using the video title
    const searchUrl = new URL(`${BASE_URL}/search`);
    searchUrl.searchParams.set('part', 'snippet');
    searchUrl.searchParams.set('relatedToVideoId', videoId);
    searchUrl.searchParams.set('type', 'video');
    searchUrl.searchParams.set('maxResults', maxResults.toString());
    searchUrl.searchParams.set('key', API_KEY);

    const response = await fetch(searchUrl.toString(), {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      // Fallback to search by title
      const { videos } = await searchVideos(video.title.split(' ').slice(0, 3).join(' '), maxResults);
      return videos.filter(v => v.id !== videoId);
    }

    const data: YouTubeSearchResponse = await response.json();

    return data.items
      .filter(item => item.id.videoId && item.id.videoId !== videoId)
      .map(item => ({
        id: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnail: item.snippet.thumbnails.high?.url || 
                   item.snippet.thumbnails.medium?.url || 
                   item.snippet.thumbnails.default.url,
        channelTitle: item.snippet.channelTitle,
        channelId: item.snippet.channelId,
        publishedAt: item.snippet.publishedAt,
      }));
  } catch (error) {
    console.error('Error fetching related videos:', error);
    return [];
  }
}

// Format view count
export function formatViewCount(count?: string): string {
  if (!count) return '';
  const num = parseInt(count, 10);
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M views`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K views`;
  }
  return `${num} views`;
}

// Format publish date
export function formatPublishDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`;
  return `${Math.floor(diffInSeconds / 31536000)} years ago`;
}

// Format duration from ISO 8601
export function formatDuration(duration?: string): string {
  if (!duration) return '';
  
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '';

  const hours = match[1] ? parseInt(match[1], 10) : 0;
  const minutes = match[2] ? parseInt(match[2], 10) : 0;
  const seconds = match[3] ? parseInt(match[3], 10) : 0;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
