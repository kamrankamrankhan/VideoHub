import { NextRequest, NextResponse } from 'next/server';
import { searchVideos } from '@/lib/youtube';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');
  const maxResults = parseInt(searchParams.get('maxResults') || '12', 10);
  const pageToken = searchParams.get('pageToken') || undefined;

  if (!query) {
    return NextResponse.json(
      { error: 'Search query is required' },
      { status: 400 }
    );
  }

  try {
    const result = await searchVideos(query, maxResults, pageToken);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('Search API Error:', error);
    return NextResponse.json(
      { error: 'Failed to search videos' },
      { status: 500 }
    );
  }
}
