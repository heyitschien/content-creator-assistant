import type { NormalizedVideo } from '@/lib/types';

export async function searchPixabay(query: string, limit = 10): Promise<NormalizedVideo[]> {
  const apiKey = process.env.PIXABAY_API_KEY;
  if (!apiKey) {
    throw new Error('PIXABAY_API_KEY not configured');
  }

  const response = await fetch(
    `https://pixabay.com/api/videos/?key=${apiKey}&q=${encodeURIComponent(query)}&per_page=${limit}`,
  );

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Pixabay rate limit exceeded');
    }
    throw new Error(`Pixabay API error: ${response.statusText}`);
  }

  const data = await response.json();
  return normalizePixabayVideos(data.hits || []);
}

function normalizePixabayVideos(videos: any[]): NormalizedVideo[] {
  return videos.map(video => ({
    id: `pixabay-${video.id}`,
    provider: 'pixabay' as const,
    thumbnail: video.picture || video.thumbnail,
    duration: video.duration,
    width: video.width,
    height: video.height,
    downloadUrl: video.videos?.medium?.url || video.videos?.small?.url || '',
    previewUrl: video.picture || video.thumbnail,
    license: 'free',
    url: `https://pixabay.com/videos/id-${video.id}/`,
  }));
}

