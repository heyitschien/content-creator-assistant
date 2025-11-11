import { NextRequest, NextResponse } from 'next/server';
import { searchPexels } from '@/lib/api/pexels';
import { searchPixabay } from '@/lib/api/pixabay';
import { searchCache } from '@/lib/utils/cache';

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
  const cacheKey = `search-videos:${query}:${provider}`;
  const cached = searchCache.get(cacheKey);
  if (cached) {
    return NextResponse.json({ ...cached, cached: true });
  }

  const results: { pexels?: any[]; pixabay?: any[] } = {};

  // Search based on provider
  if (provider === 'all' || provider === 'pexels') {
    const pexelsResult = await Promise.allSettled([searchPexels(query, 10)]);
    if (pexelsResult[0].status === 'fulfilled') {
      results.pexels = pexelsResult[0].value;
    }
  }

  if (provider === 'all' || provider === 'pixabay') {
    const pixabayResult = await Promise.allSettled([searchPixabay(query, 10)]);
    if (pixabayResult[0].status === 'fulfilled') {
      results.pixabay = pixabayResult[0].value;
    }
  }

  // Cache results
  searchCache.set(cacheKey, results);

  return NextResponse.json(results);
}

