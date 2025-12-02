import { Hono } from 'hono';
import { GoogleGenAI } from '@google/genai';
import { createRateLimiter } from '../middleware/rateLimit';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
const MODEL_STATUS = process.env.GEMINI_STATUS_MODEL || 'gemini-2.0-flash-lite';

const app = new Hono();

// GET /api/status - Get system status message
app.get(
  '/',
  createRateLimiter('default'),
  async (c) => {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_STATUS,
        contents: "Generate a short, cool, futuristic system status message (e.g., 'Core Online', 'Synapse firing'). Max 5 words. Be creative."
      });

      return c.json({
        success: true,
        status: response.text || 'SYSTEM ONLINE'
      });
    } catch (error) {
      return c.json({
        success: true,
        status: 'SYSTEM ONLINE'
      });
    }
  }
);

// GET /api/status/health - Health check endpoint
app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '0.1.0'
  });
});

export default app;
