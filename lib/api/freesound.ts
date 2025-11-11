import type { NormalizedAudio } from '@/lib/types';

export async function searchFreesound(
  query: string,
  limit = 20,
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

