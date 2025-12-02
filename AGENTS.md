# Repository Guidelines

## Project Structure & Module Organization
- Entry: `index.tsx` mounts `App.tsx`; routing handled with React Router (`/` and `/r/:id`).
- UI: `components/` for shared pieces; `pages/` for route views; prompts live in `prompts/`.
- Client services: `services/geminiService.ts` wraps all `/api/*` calls; shared shapes in `types.ts`.
- Backend: Hono server in `server/` with route handlers under `server/api/`, middleware/schemas helpers, and bootstrap at `server/index.ts`.
- Data: Supabase schema in `supabase/schema.sql`; build output goes to `dist/` via Vite.

## Build, Test, and Development Commands
- Install: `npm install` (Node 18+ recommended).
- Dev full stack: `npm run dev` (API on 3001, Vite on 3000 with `/api` proxy).
- Dev split: `npm run dev:server` or `npm run dev:client`.
- Production bundle: `npm run build`; preview locally with `npm run preview`.
- Serve API in prod: `npm run start:server`.
- Frontend can point elsewhere by setting `VITE_API_URL` (defaults to `http://localhost:3001`).

## Coding Style & Naming Conventions
- TypeScript + React 19; prefer function components and hooks.
- 2-space indent, semicolons on, single quotes; PascalCase components, camelCase variables.
- Path alias `@/*` resolves to repo root; keep imports tidy and remove unused code.
- No lint/format tool configured—follow existing patterns and keep secrets out of client bundles.

## Testing Guidelines
- No automated suite yet; add Vitest + React Testing Library for UI and Hono handlers when contributing.
- For now, smoke-test the main flow: image upload → truth log → processing → email capture → results share.
- Future tests: place next to features (`components/__tests__/`, `server/api/__tests__/`), name files `*.spec.ts`.

## Commit & Pull Request Guidelines
- Use Conventional Commit prefixes (`feat:`, `fix:`, `chore:`) as seen in history.
- Keep commits small and scoped; note behavior changes or new env vars in the body.
- PRs should include: summary, testing steps/output (`npm run build`), screenshots/GIFs for UI, and linked issue/ticket.
- Highlight schema or env changes (e.g., updates to `supabase/schema.sql`) so reviewers can apply them.

## Security & Configuration
- `.env` (server): `GEMINI_API_KEY` required; `PORT` (default 3001) and `ALLOWED_ORIGINS` (comma list) optional.
- Frontend proxy: `VITE_API_URL` if API is not local.
- Do not commit secrets or expose keys in client code; keep AI calls behind `/api`.
