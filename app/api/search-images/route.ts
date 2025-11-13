import { NextRequest, NextResponse } from 'next/server';
import { searchPexelsImages } from '@/lib/api/pexels';
import { searchPixabayImages } from '@/lib/api/pixabay';
import { searchCache } from '@/lib/utils/cache';
import type { ImageSearchResults } from '@/lib/types';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q') || '';
  const provider = searchParams.get('provider') || 'all';

  if (!query.trim()) {
    return NextResponse.json(
      { error: 'Query parameter "q" is required' },
      { status: 400 }
    );
  }

  // Check cache
  const cacheKey = `search-images:${query}:${provider}`;
  const cached = searchCache.get(cacheKey) as ImageSearchResults | null;
  if (cached) {
    return NextResponse.json({ ...cached, cached: true });
  }

  const results: { pexels?: any[]; pixabay?: any[] } = {};

  // Search based on provider
  if (provider === 'all' || provider === 'pexels') {
    const pexelsResult = await Promise.allSettled([searchPexelsImages(query, 10)]);
    if (pexelsResult[0].status === 'fulfilled') {
      results.pexels = pexelsResult[0].value;
    }
  }

  if (provider === 'all' || provider === 'pixabay') {
    const pixabayResult = await Promise.allSettled([searchPixabayImages(query, 10)]);
    if (pixabayResult[0].status === 'fulfilled') {
      results.pixabay = pixabayResult[0].value;
    }
  }

  const imageResults: ImageSearchResults = {
    images: {
      pexels: results.pexels || [],
      pixabay: results.pixabay || [],
    },
    query,
    timestamp: new Date().toISOString(),
  };

  // Cache results
  searchCache.set(cacheKey, imageResults);

  return NextResponse.json(imageResults);
}

