# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**NANO_HABITS** is a bio-optimization lead magnet that visualizes the biological impact of user habits over 5 years using Google Gemini AI. It's a monorepo with a React/Vite frontend and a Hono.js API backend that proxies Gemini calls (keeping API keys server-side).

The app collects user biometric data (sleep, stress, nutrition, activity, focus), generates AI-powered "Future Self" visualizations, and captures leads via email gate before showing results.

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

# Start server in production
npm run start:server
```

## Project Structure

```
nano_habits_ngx/
├── App.tsx                 # Main app component with view state machine
├── index.tsx               # React entry point with router setup
├── types.ts                # Shared TypeScript interfaces
├── components/
│   ├── HeroSection.tsx     # Landing + image upload
│   ├── TruthLog.tsx        # Habit questionnaire form
│   ├── ProcessingState.tsx # Loading animation
│   ├── EmailCapture.tsx    # Lead capture gate
│   ├── ResultsView.tsx     # Final results display
│   ├── FutureComparator.tsx # AI-generated before/after slider
│   ├── AgentWidget.tsx     # ORACLE chatbot modal
│   ├── BioCard.tsx         # Shareable result card
│   ├── ShareButtons.tsx    # Social sharing (Twitter, WhatsApp)
│   └── ...
├── pages/
│   └── SharedResult.tsx    # Deep link result page (/r/:id)
├── prompts/
│   └── futureSelf.ts       # AI prompts for decay/optimized images
├── services/
│   └── geminiService.ts    # Frontend API client (all /api/* calls)
├── server/
│   ├── index.ts            # Hono server entry point
│   ├── api/
│   │   ├── analyze.ts      # Image analysis endpoint
│   │   ├── chat.ts         # ORACLE chatbot + search + protocol
│   │   ├── image.ts        # Image generation/editing
│   │   ├── leads.ts        # Lead capture
│   │   ├── results.ts      # Result storage for deep links
│   │   └── status.ts       # System health
│   ├── middleware/
│   │   ├── rateLimit.ts    # In-memory rate limiter
│   │   └── validate.ts     # Zod validation middleware
│   ├── schemas/
│   │   └── index.ts        # All Zod schemas
│   ├── storage.ts          # Dual storage (JSON local / Supabase prod)
│   └── supabaseClient.ts   # Supabase configuration
└── supabase/
    └── schema.sql          # Database schema for leads & results
```

## Architecture

### Frontend (React 19 + Vite)

- **Entry point**: `index.tsx` → `App.tsx`
- **View flow**: `hero` → `truthLog` → `processing` → `emailCapture` → `results`
- **State management**: React hooks + Zustand available; `ViewState` type controls navigation
- **Routing**: React Router with `/` (main app) and `/r/:id` (shared results)
- **Styling**: Tailwind CSS via CDN with custom cyberpunk/lab theme
- **API calls**: All AI operations go through `/api/*` proxy (see `services/geminiService.ts`)

### Backend (Hono.js)

- **Entry point**: `server/index.ts` (port 3001, configurable via `PORT`)
- **Middleware**: CORS, logger, secureHeaders, per-endpoint rate limiting, Zod validation
- **API routes**:
  - `POST /api/analyze` - Analyze uploaded image for biometric markers
  - `POST /api/chat` - ORACLE chatbot conversation
  - `POST /api/chat/search` - Google-grounded search for bio trends
  - `POST /api/chat/protocol` - Deep bio-optimization protocol (uses thinking mode)
  - `POST /api/image/generate` - Generate future self images
  - `POST /api/image/edit` - Edit user photos with decay/optimized effects
  - `POST /api/leads` - Capture email leads
  - `POST /api/results` - Save result for sharing
  - `GET /api/results/:id` - Retrieve shared result
  - `GET /api/status` - System health check

### Key Patterns

**Validation**: All API inputs validated with Zod schemas (`server/schemas/index.ts`). Middleware in `server/middleware/validate.ts` attaches validated data to Hono context.

**Rate Limiting**: In-memory rate limiter per IP/endpoint (`server/middleware/rateLimit.ts`). Daily limits:
- `analyze`: 10/day
- `chat`: 100/day
- `search`: 20/day
- `protocol`: 5/day
- `imageGen`: 5/day
- `imageEdit`: 10/day

**Storage**: Dual storage layer (`server/storage.ts`):
- **Local dev**: JSON files in `server/data/`
- **Production**: Supabase (when `SUPABASE_URL` is set)
- Functions: `storeLead`, `findLeadByEmail`, `storeResult`, `getResultById`, `incrementShareCount`

**Frontend API Client**: `services/geminiService.ts` exports typed functions that call backend endpoints. All Gemini operations are proxied - never call `@google/genai` directly from frontend.

**AI Prompts**: `prompts/futureSelf.ts` contains prompt generators for decay/optimized image transformations based on user habits.

## Environment Variables

Required in `.env`:
```
GEMINI_API_KEY=your-key
```

Optional:
```
# Supabase (recommended for production)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-key

# Server config
PORT=3001
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

# Frontend (for pointing to different API)
VITE_API_URL=http://localhost:3001

# Model overrides (all optional)
GEMINI_CHAT_MODEL=gemini-2.5-flash-preview-05-20
GEMINI_SEARCH_MODEL=
GEMINI_ANALYZE_MODEL=
GEMINI_IMAGE_MODEL=gemini-2.0-flash-preview-image-generation
GEMINI_STATUS_MODEL=
```

## Data Types

Core types in `types.ts`:
- `UserData`: Sleep (3-10), stress (1-10), nutrition, activity, focus values from TruthLog form
- `ViewState`: Union of view names (`'hero' | 'truthLog' | 'processing' | 'emailCapture' | 'results'`)
- `ResultData`: Saved result with `shareUrl` for deep linking
- `Message`: Chat message with role, text, optional type/action

Zod schemas mirror these in `server/schemas/index.ts` for backend validation.

## Routes

- `/` - Main app (SPA with view state machine)
- `/r/:id` - Shared result page (loads via `getResult()`)

## Key Features

1. **Image Analysis**: User uploads photo → Gemini analyzes biometric markers
2. **TruthLog Form**: Collects 5 habit metrics (sleep, stress, nutrition, activity, focus)
3. **Future Self Comparison**: AI-generated slider showing decay vs. optimized future
4. **ORACLE Chatbot**: AI assistant specializing in bio-optimization (Spanish by default)
5. **Deep Protocols**: Extended reasoning mode for detailed optimization plans
6. **Social Sharing**: Twitter/WhatsApp share buttons with deep link URLs
7. **Lead Capture**: Email gate before showing results

## Coding Conventions

- TypeScript + React 19; prefer function components and hooks
- 2-space indent, semicolons, single quotes
- PascalCase for components, camelCase for variables/functions
- Path alias `@/*` resolves to repo root
- Spanish is the primary user-facing language; English for code/comments
- No lint/format tool configured - follow existing patterns
- Keep secrets out of client bundles; all AI calls go through `/api`

## Testing

- No automated test suite yet
- Smoke test the main flow: image upload → truth log → processing → email capture → results share
- Future tests should use Vitest + React Testing Library
- Place tests next to features: `components/__tests__/`, `server/api/__tests__/`

## Commit Guidelines

- Use Conventional Commits: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`
- Keep commits small and focused
- Note new env vars or schema changes in commit body
