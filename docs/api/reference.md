# Content Creator Assistant - API Reference

## API Endpoints

### GET `/api/search-all`

Search all APIs (Pexels, Pixabay, Freesound) simultaneously.

**Query Parameters:**
- `q` (required): Search query string

**Example:**
```bash
GET /api/search-all?q=office%20work
```

**Response:**
```json
{
  "videos": {
    "pexels": [...],
    "pixabay": [...]
  },
  "audio": [...],
  "query": "office work",
  "timestamp": "2024-11-11T12:00:00.000Z",
  "cached": false
}
```

**Status Codes:**
- `200`: Success
- `400`: Missing query parameter
- `500`: Server error

---

### GET `/api/search-videos`

Search video APIs (Pexels + Pixabay).

**Query Parameters:**
- `q` (required): Search query string
- `provider` (optional): `'pexels'`, `'pixabay'`, or `'all'` (default: `'all'`)

**Example:**
```bash
GET /api/search-videos?q=office%20work&provider=all
```

**Response:**
```json
{
  "pexels": [...],
  "pixabay": [...]
}
```

---

### GET `/api/search-audio`

Search Freesound API.

**Query Parameters:**
- `q` (required): Search query string
- `min_duration` (optional): Minimum duration in seconds
- `max_duration` (optional): Maximum duration in seconds

**Example:**
```bash
GET /api/search-audio?q=whoosh&min_duration=1&max_duration=5
```

**Response:**
```json
{
  "results": [...],
  "count": 20
}
```

---

## Data Types

### NormalizedVideo

```typescript
interface NormalizedVideo {
  id: string;              // "pexels-12345" or "pixabay-67890"
  provider: 'pexels' | 'pixabay';
  thumbnail: string;       // Thumbnail image URL
  duration: number;        // Duration in seconds
  width: number;           // Video width in pixels
  height: number;          // Video height in pixels
  downloadUrl: string;     // Direct download URL
  previewUrl: string;       // Preview/thumbnail URL
  license: string;          // License type
  url: string;              // Original page URL
}
```

### NormalizedAudio

```typescript
interface NormalizedAudio {
  id: string;              // "freesound-12345"
  provider: 'freesound';
  name: string;            // Sound name
  description: string;     // Description (may contain HTML)
  tags: string[];          // Array of tags
  duration: number;        // Duration in seconds
  previewUrl: string;     // Preview audio URL (MP3)
  license: string;         // License URL
  username: string;        // Creator username
  url: string;             // Freesound page URL
}
```

---

## Error Responses

### Rate Limit Exceeded

```json
{
  "error": "Rate limit exceeded",
  "provider": "pexels",
  "retryAfter": 3600
}
```

### API Error

```json
{
  "error": "API error",
  "provider": "freesound",
  "details": "Invalid API key"
}
```

### Missing Query

```json
{
  "error": "Query parameter 'q' is required"
}
```

---

## Rate Limits

| API | Free Tier | Notes |
|-----|-----------|-------|
| **Pexels** | 200/hour | Limiting factor |
| **Pixabay** | 100/minute | Very generous |
| **Freesound** | 60/minute | Plenty for most use cases |

**Recommendation**: Implement caching to reduce API calls.

---

## Caching

Results are cached for **5 minutes** by default.

**Cache Key Format:**
- `search-all:{query}`
- `search-videos:{query}:{provider}`
- `search-audio:{query}:{filters}`

**Cache Behavior:**
- Same query within 5 minutes = cached response
- Cache includes `cached: true` flag in response
- Cache is in-memory (resets on server restart)

---

## Best Practices

### 1. Handle Errors Gracefully

```typescript
try {
  const results = await fetch('/api/search-all?q=office');
  const data = await results.json();
  // Handle results
} catch (error) {
  // Show user-friendly error message
  console.error('Search failed:', error);
}
```

### 2. Show Loading States

```typescript
const [loading, setLoading] = useState(false);

const handleSearch = async () => {
  setLoading(true);
  try {
    // Search...
  } finally {
    setLoading(false);
  }
};
```

### 3. Implement Progressive Loading

```typescript
// Show results as they arrive
const [results, setResults] = useState({ pexels: [], pixabay: [], audio: [] });

// Update progressively
if (pexelsData) setResults(prev => ({ ...prev, pexels: pexelsData }));
if (pixabayData) setResults(prev => ({ ...prev, pixabay: pixabayData }));
if (audioData) setResults(prev => ({ ...prev, audio: audioData }));
```

### 4. Respect Rate Limits

```typescript
// Track usage
const usage = getUsageCount();
if (usage > 180) {
  showWarning("Approaching rate limit");
}
```

---

## Example Usage

### Frontend Search

```typescript
async function searchAssets(query: string) {
  const response = await fetch(`/api/search-all?q=${encodeURIComponent(query)}`);
  
  if (!response.ok) {
    throw new Error('Search failed');
  }
  
  const data = await response.json();
  return data;
}

// Usage
const results = await searchAssets('office work');
console.log(results.videos.pexels); // Pexels videos
console.log(results.videos.pixabay); // Pixabay videos
console.log(results.audio); // Freesound audio
```

### Filtered Audio Search

```typescript
async function searchAudio(query: string, minDuration?: number, maxDuration?: number) {
  const params = new URLSearchParams({ q: query });
  if (minDuration) params.set('min_duration', minDuration.toString());
  if (maxDuration) params.set('max_duration', maxDuration.toString());
  
  const response = await fetch(`/api/search-audio?${params}`);
  const data = await response.json();
  return data.results;
}

// Usage
const shortSounds = await searchAudio('whoosh', 1, 3); // 1-3 seconds
```

---

## Testing

### Test Search Endpoint

```bash
# Test search-all
curl "http://localhost:3000/api/search-all?q=office%20work"

# Test search-videos
curl "http://localhost:3000/api/search-videos?q=office%20work"

# Test search-audio
curl "http://localhost:3000/api/search-audio?q=whoosh"
```

### Test with Rate Limits

```bash
# Make 200+ requests quickly to test rate limiting
for i in {1..210}; do
  curl "http://localhost:3000/api/search-all?q=test$i" &
done
```

---

**See Also:**
- [Technical Implementation](../architecture/technical-implementation.md) - Detailed code examples
- [Challenges & Solutions](../guides/challenges-solutions.md) - Error handling strategies

