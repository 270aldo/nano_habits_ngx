# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NANO_HABITS is a bio-optimization lead magnet that visualizes the biological impact of user habits over 5 years using Google Gemini AI. It's a monorepo with a React/Vite frontend and a Hono.js API backend that proxies Gemini calls (keeping API keys server-side).

## Commands

```bash
# Development (starts both frontend and backend concurrently)
npm run dev

# Frontend only (Vite dev server on port 3000)
npm run dev:client

# Backend only (Hono server on port 3001)
npm run dev:server

# Production build
npm run build

# Preview production build
npm run preview
```

## Architecture

### Frontend (React 19 + Vite)
- **Entry point**: `index.tsx` → `App.tsx`
- **View flow**: `hero` → `truthLog` → `processing` → `emailCapture` → `results`
- **State management**: React hooks with `ViewState` type controlling navigation
- **Styling**: Tailwind CSS via CDN with custom cyberpunk theme
- **API calls**: All AI operations go through `/api/*` proxy (see `services/geminiService.ts`)

### Backend (Hono.js)
- **Entry point**: `server/index.ts` (port 3001)
- **API routes mounted at**:
  - `/api/analyze` - Image analysis (biometric markers)
  - `/api/chat` - ORACLE chatbot + `/search` (grounded) + `/protocol` (deep reasoning)
  - `/api/image` - `/generate` and `/edit` endpoints
  - `/api/leads` - Email capture
  - `/api/results` - Deep link storage and retrieval
  - `/api/status` - System health

### Key Patterns

**Validation**: All API inputs validated with Zod schemas (`server/schemas/index.ts`). Middleware in `server/middleware/validate.ts` attaches validated data to context.

**Rate Limiting**: In-memory rate limiter per IP/endpoint (`server/middleware/rateLimit.ts`). Limits defined per endpoint (e.g., 10 analyses/day, 100 chats/day).

**Storage**: Dual storage layer (`server/storage.ts`) - JSON files for local dev, Supabase for production. Functions: `storeLead`, `findLeadByEmail`, `storeResult`, `getResultById`.

**Frontend API Client**: `services/geminiService.ts` exports typed functions that call backend endpoints. All Gemini operations are proxied - never call `@google/genai` directly from frontend.

## Environment Variables

Required in `.env`:
```
GEMINI_API_KEY=your-key
```

Optional:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-key
ALLOWED_ORIGINS=http://localhost:3000
GEMINI_CHAT_MODEL=gemini-2.5-flash-preview-05-20
GEMINI_IMAGE_MODEL=gemini-2.0-flash-preview-image-generation
```

## Data Types

Core types in `types.ts`:
- `UserData`: Sleep, stress, nutrition, activity, focus values from TruthLog form
- `ViewState`: Union of view names controlling app navigation
- `ResultData`: Saved result with shareUrl for deep linking

Zod schemas mirror these in `server/schemas/index.ts` for backend validation.

## Routes

- `/` - Main app (SPA with view state machine)
- `/r/:id` - Shared result page (loads via `getResult()`)
