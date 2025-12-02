import { Hono } from 'hono';
import { GoogleGenAI } from '@google/genai';
import { createRateLimiter } from '../middleware/rateLimit';
import { validateBody, getValidatedBody } from '../middleware/validate';
import { analyzeImageSchema, type AnalyzeImageRequest } from '../schemas';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
const MODEL_ANALYZE = process.env.GEMINI_ANALYZE_MODEL || 'gemini-2.5-flash-preview-05-20';

const app = new Hono();

// POST /api/analyze - Analyze user image for biometric markers
app.post(
  '/',
  createRateLimiter('analyze'),
  validateBody(analyzeImageSchema),
  async (c) => {
    const { image, mimeType } = getValidatedBody<AnalyzeImageRequest>(c);

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ANALYZE,
        contents: {
          parts: [
            { inlineData: { mimeType, data: image } },
            {
              text: `Analyze this face for biological markers of stress, sleep deprivation, and hydration.
              Be brief, clinical, and futuristic (NGX Labs style).
              Output a short diagnostic summary in Spanish.
              Focus on: cortisol indicators, sleep debt markers, hydration levels, skin stress.`
            }
          ]
        }
      });

      return c.json({
        success: true,
        analysis: response.text || 'Analysis complete. Markers identified.'
      });
    } catch (error) {
      console.error('Analyze Error:', error);
      return c.json({
        success: false,
        analysis: 'Visual cortex connection failed.',
        error: 'Failed to analyze image'
      }, 500);
    }
  }
);

export default app;
