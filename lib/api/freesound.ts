import type { NormalizedAudio } from '@/lib/types';
import { getQueryVariations } from '@/lib/utils/queryProcessor';

const MIN_RESULTS_THRESHOLD = 3;
const MAX_QUERY_VARIATIONS = 3;

/**
 * Performs a single Freesound API search with a specific query
 */
async function searchFreesoundSingle(
  query: string,
  limit: number,
  filters?: { minDuration?: number; maxDuration?: number }
): Promise<NormalizedAudio[]> {
  const apiKey = process.env.FREESOUND_API_KEY;
  if (!apiKey) {
    throw new Error('FREESOUND_API_KEY not configured');
  }

  // Build filter string
  let filterStr = '';
  if (filters) {
    const parts: string[] = [];
    if (filters.minDuration) parts.push(`duration:[${filters.minDuration} TO ]`);
    if (filters.maxDuration) parts.push(`duration:[ TO ${filters.maxDuration}]`);
    filterStr = parts.join(' ');
  }

  const url = new URL('https://freesound.org/apiv2/search/text/');
  url.searchParams.set('query', query);
  url.searchParams.set('fields', 'id,name,url,description,tags,duration,filesize,previews,username,license');
  url.searchParams.set('page_size', limit.toString());
  if (filterStr) url.searchParams.set('filter', filterStr);

  const response = await fetch(url.toString(), {
    headers: {
      'Authorization': `Token ${apiKey}`,
    },
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Freesound rate limit exceeded');
    }
    throw new Error(`Freesound API error: ${response.statusText}`);
  }

  const data = await response.json();
  return normalizeFreesoundAudio(data.results || []);
}

/**
 * Searches Freesound with intelligent query processing and fallback strategies
 * Uses multi-strategy search to ensure relevant results even for long queries
 */
export async function searchFreesound(
  query: string,
  limit = 20,
  filters?: { minDuration?: number; maxDuration?: number }
): Promise<NormalizedAudio[]> {
  // Handle empty or invalid queries
  if (!query || !query.trim()) {
    return [];
  }

  // Generate query variations (most specific to least specific)
  const queryVariations = getQueryVariations(query.trim());
  
  // If no valid variations found (e.g., query contains only stop words), return empty
  if (queryVariations.length === 0) {
    return [];
  }
  
  // Limit the number of variations to avoid too many API calls
  const variationsToTry = queryVariations.slice(0, MAX_QUERY_VARIATIONS);
  
  // Track all results with their source query for relevance sorting
  const allResults: Array<{ audio: NormalizedAudio; queryIndex: number }> = [];
  const seenIds = new Set<string>();
  
  // Try each query variation in order
  for (let i = 0; i < variationsToTry.length; i++) {
    const variation = variationsToTry[i];
    
    // Skip empty variations
    if (!variation || !variation.trim()) {
      continue;
    }
    
    try {
      const results = await searchFreesoundSingle(variation.trim(), limit, filters);
      
      // Add results that we haven't seen before
      for (const audio of results) {
        if (!seenIds.has(audio.id)) {
          seenIds.add(audio.id);
          allResults.push({ audio, queryIndex: i });
        }
      }
      
      // If we have enough results from this query, we can stop early
      // But continue if this is the first (most specific) query to get best matches
      if (i > 0 && allResults.length >= limit) {
        break;
      }
      
      // If we got good results from the first query, we might not need fallbacks
      // But still check if we have minimum threshold
      if (i === 0 && results.length >= MIN_RESULTS_THRESHOLD) {
        // We have good results, but continue to potentially get more diverse results
        // Limit the number of additional queries we try
        continue;
      }
      
    } catch (error) {
      // If a query fails, continue to next variation
      // Don't throw unless all variations fail
      console.warn(`Freesound search failed for query "${variation}":`, error);
      continue;
    }
  }
  
  // Sort results by query index (lower index = more specific = higher relevance)
  // Then take up to the limit
  const sortedResults = allResults
    .sort((a, b) => a.queryIndex - b.queryIndex)
    .slice(0, limit)
    .map(item => item.audio);
  
  return sortedResults;
}

function normalizeFreesoundAudio(audio: any[]): NormalizedAudio[] {
  return audio.map(item => ({
    id: `freesound-${item.id}`,
    provider: 'freesound' as const,
    name: item.name,
    description: item.description || '',
    tags: item.tags || [],
    duration: item.duration,
    previewUrl: item.previews?.['preview-hq-mp3'] || item.previews?.['preview-lq-mp3'] || '',
    downloadUrl: item.previews?.['preview-hq-mp3'] || item.previews?.['preview-lq-mp3'] || '', // Use preview URL as downloadable MP3
    license: item.license,
    username: item.username,
    url: item.url,
  }));
}

