import { NextRequest, NextResponse } from 'next/server';
import { searchVideos } from '@/lib/youtube';
import { CATEGORIES, VideoCategory } from '@/types/youtube';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const category = searchParams.get('category') as VideoCategory | null;
  const query = searchParams.get('q');
  const maxResults = parseInt(searchParams.get('maxResults') || '12', 10);
  const pageToken = searchParams.get('pageToken') || undefined;

  try {
    let searchQuery = query;

    if (!searchQuery && category) {
      const categoryConfig = CATEGORIES.find(c => c.id === category);
      if (!categoryConfig) {
        return NextResponse.json(
          { error: 'Invalid category' },
          { status: 400 }
        );
      }
      searchQuery = categoryConfig.query;
    }

    if (!searchQuery) {
      searchQuery = 'trending videos';
    }

    const result = await searchVideos(searchQuery, maxResults, pageToken);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch videos' },
      { status: 500 }
    );
  }
}
