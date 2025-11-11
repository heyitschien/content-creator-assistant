# Content Creator Assistant - Quick Start Commands

## Scaffold Project Structure

### Option 1: New Next.js Project

```bash
# Create new Next.js app
npx create-next-app@latest content-assistant \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --no-src-dir \
  --import-alias "@/*"

cd content-assistant

# Run scaffold script
bash ../docs/content-assistant/scaffold.sh
```

### Option 2: Add to Existing Project

```bash
# If adding to existing 365books project
cd /Users/admin/CascadeProjects/365books

# Run scaffold script
bash docs/content-assistant/scaffold.sh
```

---

## Setup Commands

```bash
# 1. Install dependencies (if needed)
npm install
# or
pnpm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your API keys

# 3. Start development server
npm run dev
```

---

## Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Type check
npm run type-check  # if configured
```

---

## Deployment Commands

### Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy to production
vercel --prod

# Set environment variables
vercel env add PEXELS_API_KEY
vercel env add PIXABAY_API_KEY
vercel env add FREESOUND_API_KEY
```

### Git + Vercel Integration

```bash
# Push to GitHub
git add .
git commit -m "Add Content Creator Assistant"
git push origin main

# Vercel will auto-deploy
# Set environment variables in Vercel dashboard
```

---

## Testing Commands

```bash
# Test API endpoints locally
curl "http://localhost:3000/api/search-all?q=office%20work"
curl "http://localhost:3000/api/search-videos?q=office%20work"
curl "http://localhost:3000/api/search-audio?q=whoosh"

# Test with filters
curl "http://localhost:3000/api/search-audio?q=whoosh&min_duration=1&max_duration=5"
```

---

## Project Structure Commands

```bash
# View project structure
tree src/ -I node_modules

# Count files
find src -type f -name "*.ts" -o -name "*.tsx" | wc -l

# Check TypeScript errors
npx tsc --noEmit
```

---

## Environment Setup

```bash
# Check environment variables
cat .env.local

# Verify API keys are set
grep -E "PEXELS_API_KEY|PIXABAY_API_KEY|FREESOUND_API_KEY" .env.local

# Test API keys (replace with your keys)
curl -H "Authorization: YOUR_PEXELS_KEY" \
  "https://api.pexels.com/videos/search?query=office&per_page=1"
```

---

## Troubleshooting Commands

```bash
# Clear Next.js cache
rm -rf .next

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check for port conflicts
lsof -ti:3000  # Kill process if needed
kill -9 $(lsof -ti:3000)

# Check environment variables
node -e "console.log(process.env.PEXELS_API_KEY)"
```

---

## Documentation Commands

```bash
# View documentation
cat docs/content-assistant/README.md
cat docs/content-assistant/overview.md
cat docs/content-assistant/setup-guide.md

# Open in editor
code docs/content-assistant/
```

---

## Quick Reference

| Task | Command |
|------|---------|
| **Create project** | `npx create-next-app@latest content-assistant --typescript --tailwind` |
| **Scaffold structure** | `bash docs/content-assistant/scaffold.sh` |
| **Start dev server** | `npm run dev` |
| **Build** | `npm run build` |
| **Deploy** | `vercel` |
| **Test API** | `curl "http://localhost:3000/api/search-all?q=test"` |

---

**See [Setup Guide](../getting-started/setup.md) for detailed instructions.**

