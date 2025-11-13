import type { NormalizedVideo, NormalizedImage } from '@/lib/types';

export async function searchPixabay(query: string, limit = 10): Promise<NormalizedVideo[]> {
  const apiKey = process.env.PIXABAY_API_KEY;
  if (!apiKey) {
    throw new Error('PIXABAY_API_KEY not configured');
  }

  // Request picture field explicitly for thumbnails
  const response = await fetch(
    `https://pixabay.com/api/videos/?key=${apiKey}&q=${encodeURIComponent(query)}&per_page=${limit}&image_type=all`,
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
  return videos.map(video => {
    // Pixabay API structure:
    // - picture: thumbnail URL
    // - videos: { small: { url, width, height }, medium: { url, width, height }, large: { url, width, height } }
    // - duration: in seconds
    const mediumVideo = video.videos?.medium;
    const smallVideo = video.videos?.small;
    const largeVideo = video.videos?.large;
    
    // Use medium quality if available, fallback to small or large
    const videoQuality = mediumVideo || smallVideo || largeVideo;
    
    // Construct thumbnail URL - try multiple sources
    let thumbnail = video.picture || video.thumbnail;
    
    // If no picture field, try to construct from video URL pattern
    if (!thumbnail && videoQuality?.url) {
      // Replace .mp4 with .jpg in the video URL to get thumbnail
      thumbnail = videoQuality.url.replace(/\.mp4$/, '.jpg');
    }
    
    // Fallback to constructed URL pattern
    if (!thumbnail) {
      thumbnail = `https://i.vimeocdn.com/video/${video.id}_640.jpg`;
    }
    
    return {
      id: `pixabay-${video.id}`,
      provider: 'pixabay' as const,
      thumbnail: thumbnail,
      duration: video.duration || 0,
      width: videoQuality?.width || video.width || 1920,
      height: videoQuality?.height || video.height || 1080,
      downloadUrl: videoQuality?.url || video.videos?.medium?.url || video.videos?.small?.url || '',
      previewUrl: thumbnail,
      license: 'free',
      url: `https://pixabay.com/videos/id-${video.id}/`,
    };
  });
}

export async function searchPixabayImages(query: string, limit = 10): Promise<NormalizedImage[]> {
  const apiKey = process.env.PIXABAY_API_KEY;
  if (!apiKey) {
    throw new Error('PIXABAY_API_KEY not configured');
  }

  const response = await fetch(
    `https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(query)}&per_page=${limit}&image_type=photo`,
  );

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Pixabay rate limit exceeded');
    }
    throw new Error(`Pixabay API error: ${response.statusText}`);
  }

  const data = await response.json();
  return normalizePixabayImages(data.hits || []);
}

function normalizePixabayImages(images: any[]): NormalizedImage[] {
  return images.map(image => ({
    id: `pixabay-${image.id}`,
    provider: 'pixabay' as const,
    thumbnail: image.webformatURL || image.previewURL,
    width: image.imageWidth || image.width,
    height: image.imageHeight || image.height,
    downloadUrl: image.largeImageURL || image.webformatURL || image.previewURL,
    previewUrl: image.webformatURL || image.previewURL,
    license: 'free',
    url: `https://pixabay.com/photos/${image.id}/`,
  }));
}

