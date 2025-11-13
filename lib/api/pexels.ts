import type { NormalizedVideo, NormalizedAudio, NormalizedImage } from '@/lib/types';

export async function searchPexels(query: string, limit = 10): Promise<NormalizedVideo[]> {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) {
    throw new Error('PEXELS_API_KEY not configured');
  }

  const response = await fetch(
    `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=${limit}`,
    {
      headers: {
        'Authorization': apiKey,
      },
    }
  );

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Pexels rate limit exceeded');
    }
    throw new Error(`Pexels API error: ${response.statusText}`);
  }

  const data = await response.json();
  return normalizePexelsVideos(data.videos || []);
}

function normalizePexelsVideos(videos: any[]): NormalizedVideo[] {
  return videos.map(video => ({
    id: `pexels-${video.id}`,
    provider: 'pexels' as const,
    thumbnail: video.image,
    duration: video.duration,
    width: video.width,
    height: video.height,
    downloadUrl: video.video_files?.[0]?.link || '',
    previewUrl: video.video_pictures?.[0]?.picture || video.image,
    license: 'free',
    url: video.url,
  }));
}

export async function searchPexelsImages(query: string, limit = 10): Promise<NormalizedImage[]> {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) {
    throw new Error('PEXELS_API_KEY not configured');
  }

  const response = await fetch(
    `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${limit}`,
    {
      headers: {
        'Authorization': apiKey,
      },
    }
  );

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Pexels rate limit exceeded');
    }
    throw new Error(`Pexels API error: ${response.statusText}`);
  }

  const data = await response.json();
  return normalizePexelsImages(data.photos || []);
}

function normalizePexelsImages(photos: any[]): NormalizedImage[] {
  return photos.map(photo => ({
    id: `pexels-${photo.id}`,
    provider: 'pexels' as const,
    thumbnail: photo.src.medium,
    width: photo.width,
    height: photo.height,
    downloadUrl: photo.src.original,
    previewUrl: photo.src.large,
    license: 'free',
    url: photo.url,
    photographer: photo.photographer,
    photographerUrl: photo.photographer_url,
  }));
}

