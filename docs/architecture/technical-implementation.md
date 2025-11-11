# Content Creator Assistant - Technical Implementation

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (matching your existing Ocean Mist theme)
- **UI Components**: React (with Lucide icons)

### Backend
- **Runtime**: Next.js API Routes (serverless)
- **Language**: TypeScript
- **Hosting**: Vercel (free tier)

### APIs
- **Pexels API**: Video search
- **Pixabay API**: Video/image search
- **Freesound API**: Sound effects search

### Storage
- **Caching**: In-memory Map (server-side)
- **User Data**: Browser localStorage (favorites, history)

### Cost
- **Total**: $0/month (all free tiers)

---

## Architecture

```
┌─────────────────┐
│   User Browser  │
└────────┬────────┘
         │
         │ HTTP Request
         ▼
┌─────────────────────────┐
│   Next.js Frontend      │
│   (React Components)    │
└────────┬────────────────┘
         │
         │ API Call
         ▼
┌─────────────────────────┐
│   Next.js API Routes    │
│   (Serverless Functions)│
└────────┬────────────────┘
         │
         │ Parallel API Calls
         ├──────────┬──────────┬──────────┐
         ▼          ▼          ▼          ▼
    ┌────────┐ ┌────────┐ ┌──────────┐ ┌─────────┐
    │ Pexels │ │Pixabay │ │Freesound │ │  Cache  │
    │  API   │ │  API   │ │   API    │ │ (Check) │
    └────────┘ └────────┘ └──────────┘ └─────────┘
         │          │          │
         └──────────┴──────────┘
                  │
                  │ Normalize & Combine
                  ▼
         ┌─────────────────┐
         │  Return Results │
         └─────────────────┘
```

---

## Project Structure

```
content-assistant/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Home/search page
│   │   ├── layout.tsx                  # Root layout
│   │   └── api/
│   │       ├── search-all/
│   │       │   └── route.ts            # Combined search endpoint
│   │       ├── search-videos/
│   │       │   └── route.ts            # Video search (Pexels + Pixabay)
│   │       └── search-audio/
│   │           └── route.ts            # Audio search (Freesound)
│   ├── components/
│   │   ├── SearchBar.tsx               # Search input component
│   │   ├── VideoCard.tsx               # Video result card
│   │   ├── AudioCard.tsx               # Audio result card
│   │   ├── ResultsGrid.tsx             # Results grid layout
│   │   ├── LoadingState.tsx            # Loading skeleton
│   │   └── ErrorMessage.tsx            # Error display
│   ├── lib/
│   │   ├── api/
│   │   │   ├── pexels.ts              # Pexels API client
│   │   │   ├── pixabay.ts             # Pixabay API client
│   │   │   └── freesound.ts           # Freesound API client
│   │   ├── utils/
│   │   │   ├── cache.ts               # Caching utilities
│   │   │   ├── normalize.ts           # Data normalization
│   │   │   └── rate-limit.ts          # Rate limit tracking
│   │   └── types/
│   │       └── index.ts                # TypeScript types
│   └── styles/
│       └── globals.css                 # Global styles
├── public/                             # Static assets
├── .env.local                          # Environment variables
├── .env.example                        # Example env file
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.js
```

---

## Core Implementation

### 1. Type Definitions

```typescript
// src/lib/types/index.ts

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
```

### 2. API Clients

#### Pexels Client

```typescript
// src/lib/api/pexels.ts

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
```

#### Pixabay Client

```typescript
// src/lib/api/pixabay.ts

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
```

#### Freesound Client

```typescript
// src/lib/api/freesound.ts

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
    license: item.license,
    username: item.username,
    url: item.url,
  }));
}
```

### 3. Caching System

```typescript
// src/lib/utils/cache.ts

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class SimpleCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private ttl: number;

  constructor(ttlMinutes = 5) {
    this.ttl = ttlMinutes * 60 * 1000;
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  set(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }
}

// Export singleton instances
export const searchCache = new SimpleCache<any>(5); // 5 minute cache
```

### 4. API Routes

#### Combined Search Endpoint

```typescript
// src/app/api/search-all/route.ts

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
  const cached = searchCache.get<SearchResults>(cacheKey);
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
```

### 5. Frontend Components

#### Search Page

```typescript
// src/app/page.tsx

'use client';

import { useState } from 'react';
import SearchBar from '@/components/SearchBar';
import ResultsGrid from '@/components/ResultsGrid';
import LoadingState from '@/components/LoadingState';
import ErrorMessage from '@/components/ErrorMessage';
import type { SearchResults } from '@/lib/types';

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch(`/api/search-all?q=${encodeURIComponent(searchQuery)}`);
      
      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <h1 className="text-4xl font-bold mb-2">Content Creator Assistant</h1>
      <p className="text-gray-600 mb-8">
        Search stock videos and sound effects from Pexels, Pixabay, and Freesound
      </p>

      <SearchBar
        value={query}
        onChange={setQuery}
        onSearch={handleSearch}
        loading={loading}
      />

      {loading && <LoadingState />}
      {error && <ErrorMessage message={error} />}
      {results && <ResultsGrid results={results} />}
    </div>
  );
}
```

---

## Environment Variables

```bash
# .env.local

# API Keys (required)
PEXELS_API_KEY=your-pexels-api-key
PIXABAY_API_KEY=your-pixabay-api-key
FREESOUND_API_KEY=your-freesound-api-key

# Optional: Feature flags
NEXT_PUBLIC_ENABLE_PEXELS=true
NEXT_PUBLIC_ENABLE_PIXABAY=true
NEXT_PUBLIC_ENABLE_FREESOUND=true
```

---

## Performance Optimizations

### 1. Parallel API Calls
```typescript
// All APIs called simultaneously
await Promise.allSettled([...])
```

### 2. Progressive Loading
```typescript
// Show results as they arrive
setResults(prev => ({ ...prev, pexels: data }));
```

### 3. Caching
```typescript
// 5-minute cache reduces API calls by 80-90%
searchCache.set(key, results);
```

### 4. Error Handling
```typescript
// Graceful degradation
Promise.allSettled([...]) // Don't fail entire search
```

---

## Testing Strategy

### Unit Tests
- API client functions
- Normalization functions
- Cache utilities

### Integration Tests
- API route endpoints
- Error handling
- Rate limit scenarios

### E2E Tests
- Full search flow
- Error scenarios
- Loading states

---

## Deployment

### Vercel (Recommended)
```bash
vercel deploy
```

### Environment Variables
Set in Vercel dashboard:
- `PEXELS_API_KEY`
- `PIXABAY_API_KEY`
- `FREESOUND_API_KEY`

---

**Next**: See [Setup Guide](../getting-started/setup.md) for step-by-step installation.

