import { NextRequest, NextResponse } from 'next/server';
import { searchFreesound } from '@/lib/api/freesound';
import { searchCache } from '@/lib/utils/cache';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q') || '';
  const minDuration = searchParams.get('min_duration') ? parseInt(searchParams.get('min_duration')!) : undefined;
  const maxDuration = searchParams.get('max_duration') ? parseInt(searchParams.get('max_duration')!) : undefined;

  if (!query.trim()) {
    return NextResponse.json(
      { error: 'Query parameter "q" is required' },
      { status: 400 }
    );
  }

  // Check cache
  const cacheKey = `search-audio:${query}:${minDuration || ''}:${maxDuration || ''}`;
  const cached = searchCache.get(cacheKey);
  if (cached) {
    return NextResponse.json({ ...cached, cached: true });
  }

  const filters = minDuration || maxDuration ? { minDuration, maxDuration } : undefined;
  const freesoundResult = await Promise.allSettled([
    searchFreesound(query, 20, filters)
  ]);

  const results = {
    results: freesoundResult[0].status === 'fulfilled' ? freesoundResult[0].value : [],
    count: freesoundResult[0].status === 'fulfilled' ? freesoundResult[0].value.length : 0,
  };

  // Cache results
  searchCache.set(cacheKey, results);

  return NextResponse.json(results);
}

