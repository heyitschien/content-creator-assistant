# Content Creator Assistant - Architecture Document

## Overview

This document explains the complete architecture of the Content Creator Assistant, including the tech stack, front-end and back-end responsibilities, deployment strategy, and why we use Next.js for both.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Next.js Frontend (React Components)                     │   │
│  │  - SearchBar.tsx                                          │   │
│  │  - ResultsGrid.tsx                                       │   │
│  │  - VideoCard.tsx, AudioCard.tsx                          │   │
│  │  - LoadingState.tsx, ErrorMessage.tsx                    │   │
│  └───────────────────┬──────────────────────────────────────┘   │
└──────────────────────┼──────────────────────────────────────────┘
                       │
                       │ HTTP Requests (fetch API)
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    VERCEL PLATFORM                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Next.js Backend (API Routes / Serverless Functions)     │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  /api/search-all/route.ts                          │  │   │
│  │  │  /api/search-videos/route.ts                        │  │   │
│  │  │  /api/search-audio/route.ts                         │  │   │
│  │  └──────────────────┬─────────────────────────────────┘  │   │
│  │                     │                                     │   │
│  │  ┌──────────────────┴─────────────────────────────────┐  │   │
│  │  │  API Client Layer                                   │  │   │
│  │  │  - pexels.ts                                        │  │   │
│  │  │  - pixabay.ts                                       │  │   │
│  │  │  - freesound.ts                                     │  │   │
│  │  └──────────────────┬─────────────────────────────────┘  │   │
│  │                     │                                     │   │
│  │  ┌──────────────────┴─────────────────────────────────┐  │   │
│  │  │  Utility Layer                                    │  │   │
│  │  │  - cache.ts (In-memory cache)                    │  │   │
│  │  │  - normalize.ts (Data normalization)              │  │   │
│  │  │  - rate-limit.ts (Rate limit tracking)          │  │   │
│  │  └──────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                       │                                           │
│                       │ Parallel API Calls                        │
│         ┌────────────┼────────────┬────────────┐                │
│         ▼            ▼            ▼            ▼                  │
│    ┌─────────┐ ┌─────────┐ ┌──────────┐ ┌─────────┐            │
│    │ Pexels  │ │ Pixabay │ │Freesound │ │  Cache  │            │
│    │   API   │ │   API   │ │   API    │ │  Check  │            │
│    └─────────┘ └─────────┘ └──────────┘ └─────────┘            │
└─────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack Breakdown

### Front-End Stack

#### Next.js 16 (App Router)
**What it is:**
- React framework for building web applications
- Uses the App Router (new routing system introduced in Next.js 13+)
- Provides server-side rendering (SSR), static site generation (SSG), and client-side rendering

**What it does:**
- Renders React components on the client-side
- Handles routing (pages, navigation)
- Manages client-side state (React hooks: useState, useEffect)
- Handles user interactions (search input, clicks, form submissions)
- Makes HTTP requests to backend API routes

**Why we use it:**
- Modern React framework with excellent developer experience
- Built-in optimization (code splitting, image optimization)
- Seamless integration with backend API routes (same codebase)
- TypeScript support out of the box
- Excellent deployment experience on Vercel

#### React
**What it is:**
- JavaScript library for building user interfaces
- Component-based architecture

**What it does:**
- Creates reusable UI components (SearchBar, VideoCard, etc.)
- Manages component state and lifecycle
- Handles user events and updates UI reactively

#### TypeScript
**What it is:**
- Typed superset of JavaScript

**What it does:**
- Provides type safety at compile time
- Catches errors before runtime
- Improves code maintainability and IDE support
- Ensures data structures match expected formats

#### Tailwind CSS
**What it is:**
- Utility-first CSS framework

**What it does:**
- Provides pre-built CSS classes for styling
- Enables rapid UI development
- Consistent design system
- Small bundle size (only used classes are included)

---

### Back-End Stack

#### Next.js API Routes (Serverless Functions)
**What it is:**
- Server-side functions that run on-demand
- Part of Next.js framework (not a separate backend service)
- Deployed as serverless functions on Vercel

**What it does:**
- Receives HTTP requests from frontend
- Executes server-side code (can't run in browser)
- Makes API calls to external services (Pexels, Pixabay, Freesound)
- Accesses environment variables securely (API keys)
- Implements caching logic
- Normalizes data from different APIs
- Returns JSON responses to frontend

**Why we need Next.js backend:**

1. **API Key Security**
   - API keys must be kept secret (never exposed to browser)
   - Backend can access environment variables securely
   - Frontend cannot see API keys

2. **CORS (Cross-Origin Resource Sharing)**
   - External APIs may block direct browser requests
   - Backend acts as proxy, avoiding CORS issues
   - Backend can make requests from server (no CORS restrictions)

3. **Rate Limit Management**
   - Track API usage across all users
   - Implement caching to reduce API calls
   - Prevent hitting rate limits

4. **Data Processing**
   - Normalize different API response formats
   - Combine results from multiple APIs
   - Filter and transform data before sending to frontend

5. **Error Handling**
   - Handle API failures gracefully
   - Retry logic for transient failures
   - Return user-friendly error messages

6. **Performance**
   - Parallel API calls (Promise.allSettled)
   - Caching reduces redundant API calls
   - Server-side processing is faster than client-side

**Example: Why not call APIs directly from frontend?**

```typescript
// ❌ BAD: API key exposed in browser
const response = await fetch(
  `https://api.pexels.com/videos/search?query=office`,
  {
    headers: {
      'Authorization': 'YOUR_API_KEY' // ⚠️ Visible in browser DevTools!
    }
  }
);

// ✅ GOOD: API key hidden in backend
// Frontend:
const response = await fetch('/api/search-all?q=office');

// Backend (/api/search-all/route.ts):
const apiKey = process.env.PEXELS_API_KEY; // ✅ Secure, not exposed
```

---

## Front-End Responsibilities

### What the Front-End Does

1. **User Interface**
   - Renders search bar, results grid, cards
   - Displays loading states, error messages
   - Handles user input and interactions

2. **State Management**
   - Manages search query state
   - Tracks loading/error states
   - Stores search results temporarily

3. **API Communication**
   - Makes HTTP requests to Next.js API routes
   - Sends search queries
   - Receives normalized results
   - Handles errors gracefully

4. **User Experience**
   - Progressive loading (show results as they arrive)
   - Optimistic UI updates
   - Client-side caching (optional, using localStorage)

### Front-End Code Structure

```
src/app/
├── page.tsx              # Main search page (client component)
├── layout.tsx            # Root layout
└── globals.css           # Global styles

src/components/
├── SearchBar.tsx         # Search input component
├── ResultsGrid.tsx       # Results display component
├── VideoCard.tsx         # Individual video card
├── AudioCard.tsx         # Individual audio card
├── LoadingState.tsx      # Loading skeleton
└── ErrorMessage.tsx      # Error display
```

### Front-End Flow

```
User types query → SearchBar component
    ↓
User clicks search → handleSearch() function
    ↓
setLoading(true) → Show loading state
    ↓
fetch('/api/search-all?q=query') → HTTP request to backend
    ↓
Receive JSON response → Normalized results
    ↓
setResults(data) → Update state
    ↓
ResultsGrid renders → Display videos and audio
```

---

## Back-End Responsibilities

### What the Back-End Does

1. **API Proxy**
   - Receives requests from frontend
   - Forwards requests to external APIs (Pexels, Pixabay, Freesound)
   - Returns combined results

2. **Security**
   - Stores API keys securely (environment variables)
   - Never exposes keys to frontend
   - Validates requests

3. **Data Normalization**
   - Converts different API formats to unified structure
   - Pexels format → NormalizedVideo
   - Pixabay format → NormalizedVideo
   - Freesound format → NormalizedAudio

4. **Caching**
   - Stores results in memory (5-minute TTL)
   - Reduces API calls by 80-90%
   - Improves response time for repeated queries

5. **Error Handling**
   - Handles API failures gracefully
   - Uses Promise.allSettled (doesn't fail entire search)
   - Returns partial results if some APIs fail

6. **Rate Limit Management**
   - Tracks API usage
   - Warns before hitting limits
   - Implements caching to reduce calls

### Back-End Code Structure

```
src/app/api/
├── search-all/
│   └── route.ts          # Combined search endpoint
├── search-videos/
│   └── route.ts          # Video-only search endpoint
└── search-audio/
    └── route.ts          # Audio-only search endpoint

src/lib/
├── api/
│   ├── pexels.ts         # Pexels API client
│   ├── pixabay.ts        # Pixabay API client
│   └── freesound.ts      # Freesound API client
├── utils/
│   ├── cache.ts          # Caching utility
│   ├── normalize.ts      # Data normalization
│   └── rate-limit.ts     # Rate limit tracking
└── types/
    └── index.ts          # TypeScript type definitions
```

### Back-End Flow

```
Frontend request → /api/search-all?q=office
    ↓
Check cache → Is query cached?
    ├─ Yes → Return cached results (50-200ms)
    └─ No → Continue
    ↓
Parallel API calls (Promise.allSettled)
    ├─ searchPexels(query)
    ├─ searchPixabay(query)
    └─ searchFreesound(query)
    ↓
Normalize responses
    ├─ Pexels format → NormalizedVideo[]
    ├─ Pixabay format → NormalizedVideo[]
    └─ Freesound format → NormalizedAudio[]
    ↓
Combine results
    ↓
Cache results (5-minute TTL)
    ↓
Return JSON response to frontend
```

---

## Deployment Architecture

### Vercel Platform

**What is Vercel?**
- Cloud platform for deploying web applications
- Optimized for Next.js applications
- Provides serverless functions, edge network, and CDN

**Why Vercel?**
- Created by Next.js team (perfect integration)
- Free tier available
- Automatic deployments from Git
- Built-in environment variable management
- Global CDN for fast content delivery
- Serverless functions scale automatically

### Deployment Structure

```
┌─────────────────────────────────────────────────────────────┐
│                      VERCEL PLATFORM                        │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Edge Network (CDN)                                  │  │
│  │  - Static assets (HTML, CSS, JS)                     │  │
│  │  - Served from edge locations worldwide               │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Next.js Frontend (Static/SSR)                      │  │
│  │  - React components                                 │  │
│  │  - Client-side JavaScript                           │  │
│  │  - Served from edge or generated at build time      │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Serverless Functions (API Routes)                  │  │
│  │  - /api/search-all                                  │  │
│  │  - /api/search-videos                               │  │
│  │  - /api/search-audio                                │  │
│  │  - Runs on-demand (scales automatically)            │  │
│  │  - Cold starts: 2-5 seconds (first request)         │  │
│  │  - Warm requests: 200-500ms                         │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Environment Variables                               │  │
│  │  - PEXELS_API_KEY (secure, not exposed)              │  │
│  │  - PIXABAY_API_KEY (secure, not exposed)            │  │
│  │  - FREESOUND_API_KEY (secure, not exposed)           │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### How Deployment Works

1. **Build Process**
   ```bash
   git push → Vercel detects changes
       ↓
   npm run build → Next.js builds application
       ↓
   - Compiles TypeScript
   - Bundles React components
   - Generates static pages (if any)
   - Prepares serverless functions
       ↓
   Deploy to Vercel
   ```

2. **Runtime**
   - **Frontend**: Served as static files or server-rendered pages
   - **Backend**: Serverless functions run on-demand
   - **Caching**: In-memory cache (resets on function restart)

3. **Request Flow**
   ```
   User → Vercel Edge → Frontend (React)
       ↓
   User searches → Frontend makes request
       ↓
   /api/search-all → Serverless function starts
       ↓
   Function executes → Calls external APIs
       ↓
   Returns response → Frontend receives results
       ↓
   Function may stay warm → Next request faster
   ```

### Deployment Configuration

**Vercel Configuration (`vercel.json` - optional)**
```json
{
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 10
    }
  },
  "env": {
    "PEXELS_API_KEY": "@pexels_api_key",
    "PIXABAY_API_KEY": "@pixabay_api_key",
    "FREESOUND_API_KEY": "@freesound_api_key"
  }
}
```

**Environment Variables (set in Vercel Dashboard)**
- `PEXELS_API_KEY`: Your Pexels API key
- `PIXABAY_API_KEY`: Your Pixabay API key
- `FREESOUND_API_KEY`: Your Freesound API key

---

## Why Next.js Backend? (Detailed Explanation)

### 1. **Monorepo Architecture**
- Frontend and backend in same codebase
- Shared TypeScript types
- Easier development and deployment
- Single repository to manage

### 2. **API Routes = Serverless Functions**
- Next.js API routes become Vercel serverless functions
- No separate backend server to manage
- Automatic scaling
- Pay only for what you use (free tier available)

### 3. **Security Benefits**

**Without Backend (Direct API Calls):**
```typescript
// ❌ API key exposed in browser
const apiKey = 'abc123xyz'; // Visible in DevTools → Network tab
fetch('https://api.pexels.com/videos/search', {
  headers: { 'Authorization': apiKey }
});
```

**With Next.js Backend:**
```typescript
// ✅ API key secure on server
// Frontend:
fetch('/api/search-all?q=office'); // No API key needed

// Backend (route.ts):
const apiKey = process.env.PEXELS_API_KEY; // Secure, never sent to browser
```

### 4. **CORS Avoidance**
- External APIs may block browser requests
- Backend makes requests from server (no CORS restrictions)
- Frontend only talks to your own API routes

### 5. **Performance Optimization**
- **Caching**: Server-side cache reduces API calls
- **Parallel Processing**: Backend can call multiple APIs simultaneously
- **Data Transformation**: Normalize data before sending to frontend
- **Reduced Payload**: Send only necessary data to frontend

### 6. **Error Handling**
- Backend can retry failed requests
- Graceful degradation (some APIs fail, others succeed)
- Better error messages for users

### 7. **Rate Limit Management**
- Track usage across all users
- Implement smart caching
- Prevent hitting API limits

### 8. **Cost Efficiency**
- Free tier on Vercel
- Serverless functions scale to zero (no cost when not in use)
- No server maintenance required

---

## Alternative Architectures (Why Not Use Them?)

### ❌ Separate Backend Service (Express, FastAPI, etc.)
**Why not:**
- More complex deployment (need separate service)
- Higher cost (always-running server)
- More maintenance overhead
- Unnecessary for this use case

### ❌ Direct API Calls from Frontend
**Why not:**
- API keys exposed in browser (security risk)
- CORS issues with external APIs
- No caching across users
- Rate limits harder to manage
- No data normalization

### ❌ Server-Side Rendering Only
**Why not:**
- Slower initial page load
- Less interactive user experience
- More server load
- Next.js API routes are more flexible

---

## Data Flow Summary

### Complete Request Flow

```
1. User types "office work" in SearchBar
   ↓
2. Frontend: handleSearch() called
   ↓
3. Frontend: fetch('/api/search-all?q=office%20work')
   ↓
4. Vercel: Routes request to serverless function
   ↓
5. Backend: /api/search-all/route.ts executes
   ↓
6. Backend: Check cache → Not found
   ↓
7. Backend: Promise.allSettled([
     searchPexels('office work'),
     searchPixabay('office work'),
     searchFreesound('office work')
   ])
   ↓
8. Backend: Each API client:
   - Makes HTTP request to external API
   - Uses secure API key from environment
   - Receives response
   - Normalizes data format
   ↓
9. Backend: Combine results
   ↓
10. Backend: Cache results (5-minute TTL)
    ↓
11. Backend: Return JSON response
    ↓
12. Frontend: Receive results
    ↓
13. Frontend: Update state (setResults)
    ↓
14. Frontend: Render ResultsGrid with videos and audio
```

---

## Performance Characteristics

### Response Times

| Operation | Time | Notes |
|-----------|------|-------|
| **Cached Search** | 50-200ms | Instant, from memory cache |
| **First Search** | 1-3 seconds | API calls to external services |
| **Cold Start** | 2-5 seconds | First request after inactivity (Vercel free tier) |
| **Warm Request** | 200-500ms | Subsequent requests (function already running) |

### Caching Strategy

- **Server-Side Cache**: 5-minute TTL, in-memory Map
- **Cache Hit Rate**: 80-90% for repeated queries
- **Cache Benefits**: Reduces API calls, improves response time

### Scalability

- **Frontend**: Served from CDN (unlimited scale)
- **Backend**: Serverless functions scale automatically
- **Concurrent Requests**: Vercel handles automatically
- **Rate Limits**: Managed per API (Pexels: 200/hour)

---

## Security Considerations

### API Key Security
- ✅ Stored in environment variables (never in code)
- ✅ Only accessible in serverless functions
- ✅ Never sent to browser
- ✅ Encrypted at rest on Vercel

### Request Validation
- ✅ Validate query parameters
- ✅ Sanitize user input
- ✅ Rate limit per user (optional)

### Error Handling
- ✅ Don't expose API errors to users
- ✅ Generic error messages
- ✅ Log errors server-side

---

## Summary

**Frontend (Next.js + React):**
- User interface and interactions
- Makes requests to backend API routes
- Displays results to users
- Client-side state management

**Backend (Next.js API Routes):**
- Secure API key storage
- External API communication
- Data normalization and caching
- Error handling and rate limiting

**Deployment (Vercel):**
- Frontend: Static files + SSR (edge network)
- Backend: Serverless functions (on-demand)
- Environment variables: Secure storage
- Automatic scaling and CDN

**Why Next.js Backend:**
- Security (API keys not exposed)
- Performance (caching, parallel calls)
- Simplicity (monorepo, same framework)
- Cost (free tier, serverless)
- Integration (perfect Vercel support)

---

**Next Steps:**
- See [Technical Implementation](./technical-implementation.md) for code details
- See [Setup Guide](../getting-started/setup.md) for deployment instructions
- See [API Reference](../api/reference.md) for endpoint documentation

