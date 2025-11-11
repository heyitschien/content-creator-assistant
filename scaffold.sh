#!/bin/bash
# Content Creator Assistant - Scaffold Script
# This script creates the project structure and initial files

set -e

echo "🚀 Content Creator Assistant - Scaffolding Project..."
echo ""

# Check if we're in a Next.js project
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Are you in a Next.js project?"
    echo "   Run: npx create-next-app@latest content-assistant --typescript --tailwind"
    exit 1
fi

# Create directory structure
echo "📁 Creating directory structure..."
mkdir -p src/lib/api
mkdir -p src/lib/utils
mkdir -p src/lib/types
mkdir -p src/components
mkdir -p src/app/api/search-all
mkdir -p src/app/api/search-videos
mkdir -p src/app/api/search-audio

echo "✅ Directories created"

# Create .env.example if it doesn't exist
if [ ! -f ".env.example" ]; then
    echo "📝 Creating .env.example..."
    cat > .env.example << EOF
# API Keys (get from respective websites)
PEXELS_API_KEY=
PIXABAY_API_KEY=
FREESOUND_API_KEY=

# Optional: Feature flags
NEXT_PUBLIC_ENABLE_PEXELS=true
NEXT_PUBLIC_ENABLE_PIXABAY=true
NEXT_PUBLIC_ENABLE_FREESOUND=true
EOF
    echo "✅ .env.example created"
else
    echo "ℹ️  .env.example already exists"
fi

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
    echo "📝 Creating .env.local (copy from .env.example)..."
    cp .env.example .env.local
    echo "✅ .env.local created - Please add your API keys!"
else
    echo "ℹ️  .env.local already exists"
fi

# Create placeholder files with comments
echo "📝 Creating placeholder files..."

# Types
cat > src/lib/types/index.ts << 'EOF'
// Type definitions for Content Creator Assistant
// See docs/content-assistant/technical-implementation.md for full implementation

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
  url: string;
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
  url: string;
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
EOF

# API Clients (placeholders)
cat > src/lib/api/pexels.ts << 'EOF'
// Pexels API client
// See docs/content-assistant/technical-implementation.md for full implementation

import type { NormalizedVideo } from '@/lib/types';

export async function searchPexels(query: string, limit = 10): Promise<NormalizedVideo[]> {
  // TODO: Implement Pexels API client
  // See technical-implementation.md for full code
  throw new Error('Not implemented yet');
}
EOF

cat > src/lib/api/pixabay.ts << 'EOF'
// Pixabay API client
// See docs/content-assistant/technical-implementation.md for full implementation

import type { NormalizedVideo } from '@/lib/types';

export async function searchPixabay(query: string, limit = 10): Promise<NormalizedVideo[]> {
  // TODO: Implement Pixabay API client
  // See technical-implementation.md for full code
  throw new Error('Not implemented yet');
}
EOF

cat > src/lib/api/freesound.ts << 'EOF'
// Freesound API client
// See docs/content-assistant/technical-implementation.md for full implementation

import type { NormalizedAudio } from '@/lib/types';

export async function searchFreesound(
  query: string,
  limit = 20,
  filters?: { minDuration?: number; maxDuration?: number }
): Promise<NormalizedAudio[]> {
  // TODO: Implement Freesound API client
  // See technical-implementation.md for full code
  throw new Error('Not implemented yet');
}
EOF

# Cache utility
cat > src/lib/utils/cache.ts << 'EOF'
// Caching utilities
// See docs/content-assistant/technical-implementation.md for full implementation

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

export const searchCache = new SimpleCache<any>(5); // 5 minute cache
EOF

# API Routes (placeholders)
cat > src/app/api/search-all/route.ts << 'EOF'
// Combined search endpoint
// See docs/content-assistant/technical-implementation.md for full implementation

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // TODO: Implement combined search
  // See technical-implementation.md for full code
  return NextResponse.json({ error: 'Not implemented yet' }, { status: 501 });
}
EOF

cat > src/app/api/search-videos/route.ts << 'EOF'
// Video search endpoint
// See docs/content-assistant/technical-implementation.md for full implementation

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // TODO: Implement video search
  // See technical-implementation.md for full code
  return NextResponse.json({ error: 'Not implemented yet' }, { status: 501 });
}
EOF

cat > src/app/api/search-audio/route.ts << 'EOF'
// Audio search endpoint
// See docs/content-assistant/technical-implementation.md for full implementation

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // TODO: Implement audio search
  // See technical-implementation.md for full code
  return NextResponse.json({ error: 'Not implemented yet' }, { status: 501 });
}
EOF

echo "✅ Placeholder files created"

echo ""
echo "✨ Scaffolding complete!"
echo ""
echo "📚 Next steps:"
echo "   1. Add your API keys to .env.local"
echo "   2. Read docs/content-assistant/technical-implementation.md"
echo "   3. Implement the API clients and routes"
echo "   4. Create the frontend components"
echo "   5. Run: npm run dev"
echo ""
echo "📖 Documentation:"
echo "   - Overview: docs/content-assistant/overview.md"
echo "   - Setup: docs/content-assistant/setup-guide.md"
echo "   - Technical: docs/content-assistant/technical-implementation.md"
echo "   - Challenges: docs/content-assistant/challenges-solutions.md"
echo "   - API Reference: docs/content-assistant/api-reference.md"
echo ""

