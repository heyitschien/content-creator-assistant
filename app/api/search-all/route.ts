import { NextRequest, NextResponse } from 'next/server';
import { searchPexels } from '@/lib/api/pexels';
import { searchPixabay } from '@/lib/api/pixabay';
import { searchFreesound } from '@/lib/api/freesound';
import { searchCache } from '@/lib/utils/cache';
import type { SearchResults } from '@/lib/types';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q') || '';

  if (!query.trim()) {
    return NextResponse.json(
      { error: 'Query parameter "q" is required' },
      { status: 400 }
    );
  }

  // Check cache
  const cacheKey = `search-all:${query}`;
  const cached = searchCache.get(cacheKey) as SearchResults | null;
  if (cached) {
    return NextResponse.json({ ...cached, cached: true });
  }

  // Search all APIs in parallel
  const [pexelsResult, pixabayResult, freesoundResult] = await Promise.allSettled([
    searchPexels(query, 10),
    searchPixabay(query, 10),
    searchFreesound(query, 20),
  ]);

  const results: SearchResults = {
    videos: {
      pexels: pexelsResult.status === 'fulfilled' ? pexelsResult.value : [],
      pixabay: pixabayResult.status === 'fulfilled' ? pixabayResult.value : [],
    },
    audio: freesoundResult.status === 'fulfilled' ? freesoundResult.value : [],
    query,
    timestamp: new Date().toISOString(),
  };

  // Cache results
  searchCache.set(cacheKey, results);

  return NextResponse.json(results);
}

