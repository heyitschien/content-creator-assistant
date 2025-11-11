export interface NormalizedVideo {
  id: string;
  provider: 'pexels' | 'pixabay';
  thumbnail: string;
  duration: number;
  width: number;
  height: number;
  downloadUrl: string;
  previewUrl: string;
  license: string;
  url: string; // Original page URL
}

export interface NormalizedAudio {
  id: string;
  provider: 'freesound';
  name: string;
  description: string;
  tags: string[];
  duration: number;
  previewUrl: string;
  downloadUrl: string; // Direct download URL (preview MP3)
  license: string;
  username: string;
  url: string; // Freesound page URL
}

export interface SearchResults {
  videos: {
    pexels: NormalizedVideo[];
    pixabay: NormalizedVideo[];
  };
  audio: NormalizedAudio[];
  query: string;
  timestamp: string;
  cached?: boolean;
}

export interface SearchError {
  error: string;
  details?: string;
  provider?: 'pexels' | 'pixabay' | 'freesound';
}

