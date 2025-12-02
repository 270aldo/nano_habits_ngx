<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy NGX Labs (frontend + API)

Mono-repo with React/Vite frontend and Hono API proxy (Gemini). All keys stay server-side.

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies: `npm install`
2. Env vars (create `.env`):
   - `GEMINI_API_KEY` (obligatorio)
   - `PORT` (opcional, default 3001)
   - `ALLOWED_ORIGINS` (coma separada, ej. `http://localhost:3000`) 
3. Levantar todo: `npm run dev` (lanza API en 3001 y Vite en 3000 con proxy `/api`)
4. Sólo API: `npm run start:server`

Rutas clave
- Front: `http://localhost:3000`
- API: `http://localhost:3001/api/*`
- Resultados compartidos: `http://localhost:3000/r/:id`
