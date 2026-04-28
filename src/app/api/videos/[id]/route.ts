import { NextRequest, NextResponse } from 'next/server';
import { getVideoById, getRelatedVideos } from '@/lib/youtube';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const searchParams = request.nextUrl.searchParams;
  const includeRelated = searchParams.get('related') === 'true';

  try {
    const video = await getVideoById(id);

    if (!video) {
      return NextResponse.json(
        { error: 'Video not found' },
        { status: 404 }
      );
    }

    let relatedVideos = [];
    if (includeRelated) {
      relatedVideos = await getRelatedVideos(id);
    }

    return NextResponse.json({
      success: true,
      video,
      relatedVideos,
    });
  } catch (error) {
    console.error('Video API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch video' },
      { status: 500 }
    );
  }
}
