import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';

// Import API routes
import analyzeApi from './api/analyze';
import chatApi from './api/chat';
import imageApi from './api/image';
import leadsApi from './api/leads';
import resultsApi from './api/results';
import statusApi from './api/status';

const app = new Hono();

const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',').map(o => o.trim()).filter(Boolean) || ['http://localhost:3000', 'http://localhost:5173'];

// --- Middleware ---
app.use('*', logger());
app.use('*', secureHeaders());
app.use('*', cors({
  origin: allowedOrigins,
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type'],
  credentials: true
}));

// --- Health Check (root) ---
app.get('/', (c) => {
  return c.json({
    name: 'NANO_HABITS API',
    version: '0.1.0',
    status: 'operational',
    endpoints: [
      'POST /api/analyze',
      'POST /api/chat',
      'POST /api/chat/search',
      'POST /api/chat/protocol',
      'POST /api/image/generate',
      'POST /api/image/edit',
      'POST /api/leads',
      'POST /api/results',
      'GET /api/results/:id',
      'GET /api/status'
    ]
  });
});

// --- Mount API Routes ---
app.route('/api/analyze', analyzeApi);
app.route('/api/chat', chatApi);
app.route('/api/image', imageApi);
app.route('/api/leads', leadsApi);
app.route('/api/results', resultsApi);
app.route('/api/status', statusApi);

// --- Error Handler ---
app.onError((err, c) => {
  console.error(`[ERROR] ${err.message}`);
  return c.json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  }, 500);
});

// --- 404 Handler ---
app.notFound((c) => {
  return c.json({
    error: 'Not found',
    path: c.req.path
  }, 404);
});

// --- Start Server ---
const port = parseInt(process.env.PORT || '3001');

console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🧬 NANO_HABITS API Server                              ║
║   ────────────────────────────────────────────────────── ║
║   Port: ${port}                                            ║
║   Environment: ${process.env.NODE_ENV || 'development'}                        ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
`);

serve({
  fetch: app.fetch,
  port
});

export default app;
