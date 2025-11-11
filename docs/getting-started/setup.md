# Content Creator Assistant - Setup Guide

## Prerequisites

- Node.js 18+ installed
- npm, yarn, or pnpm installed
- API keys for Pexels, Pixabay, and Freesound
- Basic familiarity with Next.js and TypeScript

---

## Step 1: Scaffold Next.js App

### Option A: Create New App (Recommended)

```bash
# Create Next.js app with TypeScript
npx create-next-app@latest content-assistant \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --no-src-dir \
  --import-alias "@/*"

cd content-assistant
```

### Option B: Add to Existing 365books Project

If you want to add this as a route in your existing Next.js app:

```bash
cd /Users/admin/CascadeProjects/365books

# Create new route
mkdir -p src/app/content-assistant
mkdir -p src/app/api/search-all
mkdir -p src/app/api/search-videos
mkdir -p src/app/api/search-audio
```

---

## Step 2: Install Dependencies

```bash
# If creating new app, dependencies are already installed
# If adding to existing app, install if needed:

npm install
# or
pnpm install
# or
yarn install
```

---

## Step 3: Create Project Structure

```bash
# Create directory structure
mkdir -p src/lib/api
mkdir -p src/lib/utils
mkdir -p src/lib/types
mkdir -p src/components
mkdir -p src/styles
```

---

## Step 4: Set Up Environment Variables

### Create `.env.local` file:

```bash
# Copy example file
cp .env.example .env.local

# Or create new file
touch .env.local
```

### Add API keys to `.env.local`:

```bash
# API Keys (get from respective websites)
PEXELS_API_KEY=your-pexels-api-key-here
PIXABAY_API_KEY=your-pixabay-api-key-here
FREESOUND_API_KEY=your-freesound-api-key-here

# Optional: Feature flags
NEXT_PUBLIC_ENABLE_PEXELS=true
NEXT_PUBLIC_ENABLE_PIXABAY=true
NEXT_PUBLIC_ENABLE_FREESOUND=true
```

### Create `.env.example` (for reference):

```bash
# .env.example
PEXELS_API_KEY=
PIXABAY_API_KEY=
FREESOUND_API_KEY=
NEXT_PUBLIC_ENABLE_PEXELS=true
NEXT_PUBLIC_ENABLE_PIXABAY=true
NEXT_PUBLIC_ENABLE_FREESOUND=true
```

---

## Step 5: Get API Keys

### Pexels API Key
1. Go to https://www.pexels.com/api/
2. Sign up / Log in
3. Create new API key
4. Copy key to `.env.local`

### Pixabay API Key
1. Go to https://pixabay.com/api/docs/
2. Sign up / Log in
3. Get API key from account settings
4. Copy key to `.env.local`

### Freesound API Key
1. Go to https://freesound.org/apiv2/apply/
2. Sign up / Log in
3. Apply for API access (usually instant approval)
4. Copy key to `.env.local`

---

## Step 6: Create Core Files

### 6.1 Type Definitions

Create `src/lib/types/index.ts`:

```typescript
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
```

### 6.2 API Clients

Create `src/lib/api/pexels.ts`, `src/lib/api/pixabay.ts`, `src/lib/api/freesound.ts`
(See [Technical Implementation](../architecture/technical-implementation.md) for full code)

### 6.3 Cache Utility

Create `src/lib/utils/cache.ts`:
(See [Technical Implementation](../architecture/technical-implementation.md) for full code)

### 6.4 API Routes

Create API route files:
- `src/app/api/search-all/route.ts`
- `src/app/api/search-videos/route.ts`
- `src/app/api/search-audio/route.ts`

(See [Technical Implementation](./technical-implementation.md) for full code)

### 6.5 Components

Create component files:
- `src/components/SearchBar.tsx`
- `src/components/VideoCard.tsx`
- `src/components/AudioCard.tsx`
- `src/components/ResultsGrid.tsx`
- `src/components/LoadingState.tsx`
- `src/components/ErrorMessage.tsx`

---

## Step 7: Configure TypeScript

Update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

---

## Step 8: Configure Tailwind CSS

Update `tailwind.config.js` (if needed):

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Match your Ocean Mist theme if integrating
      colors: {
        // Add custom colors if needed
      },
    },
  },
  plugins: [],
}
```

---

## Step 9: Test Locally

```bash
# Start development server
npm run dev
# or
pnpm dev
# or
yarn dev
```

Visit http://localhost:3000

### Test Search
1. Enter a query (e.g., "office work")
2. Click search
3. Verify results appear from all APIs
4. Check browser console for errors

---

## Step 10: Deploy to Vercel

### Option A: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variables
vercel env add PEXELS_API_KEY
vercel env add PIXABAY_API_KEY
vercel env add FREESOUND_API_KEY
```

### Option B: GitHub Integration

1. Push code to GitHub
2. Go to https://vercel.com
3. Import your repository
4. Add environment variables in Vercel dashboard
5. Deploy

---

## Step 11: Verify Deployment

1. Visit your deployed URL
2. Test search functionality
3. Check API responses
4. Verify error handling

---

## Troubleshooting

### Issue: "API key not configured"
**Solution**: Check `.env.local` file exists and contains all API keys

### Issue: "Rate limit exceeded"
**Solution**: 
- Wait 1 hour (Pexels resets)
- Implement caching (reduces API calls)
- Check rate limit tracking

### Issue: "No results found"
**Solution**:
- Verify API keys are correct
- Check network tab for API errors
- Test APIs directly (curl or Postman)

### Issue: "Cold start slow"
**Solution**: 
- Normal on free tier
- Subsequent requests are fast
- Consider upgrading to Pro tier if needed

---

## Next Steps

1. ✅ **MVP Complete** - Basic search working
2. 🔄 **Add Features** - Filters, favorites, history
3. 🔄 **Improve UI** - Better cards, animations
4. 🔄 **Add Tests** - Unit, integration, E2E
5. 🔄 **Optimize** - Better caching, error handling

---

## Quick Reference Commands

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server

# Testing
npm run test         # Run tests (if configured)
npm run lint         # Run ESLint

# Deployment
vercel               # Deploy to Vercel
vercel --prod        # Deploy to production
```

---

**Ready to build!** Start with Step 1 and work through each step. See [Technical Implementation](../architecture/technical-implementation.md) for detailed code examples.

