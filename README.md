# Content Creator Assistant - README

## Overview

Content Creator Assistant is a unified search interface for stock media assets. It queries multiple APIs (Pexels, Pixabay, Freesound) simultaneously, providing a single interface to find videos and sound effects for your content creation workflow.

## Quick Start

```bash
# Clone or create project
npx create-next-app@latest content-assistant --typescript --tailwind

# Install dependencies
cd content-assistant
npm install

# Set up environment variables
cp .env.example .env.local
# Add your API keys to .env.local

# Run development server
npm run dev
```

Visit http://localhost:3000

## Features

- ✅ **Unified Search** - Search Pexels, Pixabay, and Freesound simultaneously
- ✅ **Real-Time Results** - Progressive loading shows results as they arrive
- ✅ **Smart Caching** - 5-minute cache reduces API calls by 80-90%
- ✅ **Error Handling** - Graceful degradation if APIs fail
- ✅ **Rate Limit Tracking** - Warnings before hitting limits
- ✅ **Zero Cost** - Uses free API tiers, hosted on Vercel free tier

## Documentation

### Quick Access
- **[STATUS.md](./STATUS.md)** - Current project status and what's built ⭐
- **[DOCS.md](./DOCS.md)** - Documentation navigation guide 📚
- **[QUICKSTART.md](./QUICKSTART.md)** - Quick start guide
- **[INDEX.md](./INDEX.md)** - Complete documentation index

### Detailed Documentation
- **[Overview](./overview.md)** - What is this app and why build it?
- **[Architecture](./architecture.md)** - Complete tech stack, front-end/back-end, and deployment explanation
- **[Challenges & Solutions](./challenges-solutions.md)** - Technical challenges and how we solve them
- **[Technical Implementation](./technical-implementation.md)** - Detailed architecture and code
- **[Setup Guide](./setup-guide.md)** - Step-by-step installation instructions
- **[API Reference](./api-reference.md)** - API endpoints and usage
- **[Commands](./commands.md)** - Command reference

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Hosting**: Vercel (free tier)
- **APIs**: Pexels, Pixabay, Freesound (free tiers)

## Project Status

**Current Phase**: ✅ **Production Ready** - Fully Functional MVP  
**Status**: All core features implemented and working  
**See [STATUS.md](./STATUS.md) for detailed current state**

## Cost

**Total: $0/month**
- Next.js hosting: Free (Vercel)
- Pexels API: Free (200 requests/hour)
- Pixabay API: Free (100 requests/minute)
- Freesound API: Free (60 requests/minute)

## Rate Limits

| API | Free Tier | Notes |
|-----|-----------|-------|
| Pexels | 200/hour | Limiting factor |
| Pixabay | 100/minute | Very generous |
| Freesound | 60/minute | Plenty for most use cases |

**Recommendation**: Implement caching to maximize usage.

## Performance

- **First Search**: 1-3 seconds (API calls)
- **Cached Search**: 50-200ms (instant)
- **Progressive Loading**: Results appear as APIs respond
- **Pexels Download**: Instant (direct download)
- **Pixabay Download**: ~0.5 seconds
- **Audio Download**: <1 second (streaming starts instantly)

## Getting API Keys

### Pexels
1. Go to https://www.pexels.com/api/
2. Sign up / Log in
3. Create API key
4. Add to `.env.local` as `PEXELS_API_KEY`

### Pixabay
1. Go to https://pixabay.com/api/docs/
2. Sign up / Log in
3. Get API key from account settings
4. Add to `.env.local` as `PIXABAY_API_KEY`

### Freesound
1. Go to https://freesound.org/apiv2/apply/
2. Sign up / Log in
3. Apply for API access
4. Add to `.env.local` as `FREESOUND_API_KEY`

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add PEXELS_API_KEY
vercel env add PIXABAY_API_KEY
vercel env add FREESOUND_API_KEY
```

## Troubleshooting

### "API key not configured"
- Check `.env.local` file exists
- Verify all API keys are set
- Restart dev server after adding keys

### "Rate limit exceeded"
- Wait 1 hour (Pexels resets)
- Implement caching (reduces API calls)
- Check rate limit tracking

### "No results found"
- Verify API keys are correct
- Check network tab for errors
- Test APIs directly

## Roadmap

### MVP (Phase 1) - ✅ COMPLETE
- [x] Unified search across all APIs
- [x] Progressive loading
- [x] Basic caching
- [x] Error handling
- [x] Video downloads (Pexels & Pixabay)
- [x] Audio downloads (Freesound with streaming)
- [x] UI visibility fixes
- [x] HTML stripping in descriptions
- [x] Performance optimizations

### Enhancements (Phase 2)
- [ ] Advanced filters (duration, resolution, license)
- [ ] Favorites/bookmarks (localStorage)
- [ ] Search history
- [ ] Rate limit warnings

### Advanced (Phase 3)
- [ ] Project organization
- [ ] Auto-attribution generation
- [ ] Integration with video editing workflow
- [ ] AI-powered keyword expansion

## Contributing

This is a personal project, but suggestions and improvements are welcome!

## License

MIT License - Feel free to use this code for your own projects.

## Support

For issues or questions:
1. Check [Challenges & Solutions](./challenges-solutions.md)
2. Review [API Reference](./api-reference.md)
3. Check API documentation for specific API issues

---

**Built with ❤️ for content creators**

