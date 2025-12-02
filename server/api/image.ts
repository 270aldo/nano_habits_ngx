import { Hono } from 'hono';
import { GoogleGenAI } from '@google/genai';
import { createRateLimiter } from '../middleware/rateLimit';
import { validateBody, getValidatedBody } from '../middleware/validate';
import {
  imageGenerationSchema,
  imageEditSchema,
  type ImageGenerationRequest,
  type ImageEditRequest
} from '../schemas';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
const MODEL_IMAGE = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.0-flash-preview-image-generation';

const app = new Hono();

// POST /api/image/generate - Generate future self image
app.post(
  '/generate',
  createRateLimiter('imageGen'),
  validateBody(imageGenerationSchema),
  async (c) => {
    const { prompt, size, aspectRatio } = getValidatedBody<ImageGenerationRequest>(c);

    try {
      const response = await ai.models.generateContent({
        model: MODEL_IMAGE,
        contents: { parts: [{ text: prompt }] },
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return c.json({
            success: true,
            image: `data:image/png;base64,${part.inlineData.data}`
          });
        }
      }

      return c.json({
        success: false,
        error: 'No image generated'
      }, 500);
    } catch (error) {
      console.error('Image Gen Error:', error);
      return c.json({
        success: false,
        error: 'Image generation failed'
      }, 500);
    }
  }
);

// POST /api/image/edit - Edit user image
app.post(
  '/edit',
  createRateLimiter('imageEdit'),
  validateBody(imageEditSchema),
  async (c) => {
    const { image, prompt, mimeType } = getValidatedBody<ImageEditRequest>(c);

    try {
      // Remove data URL header if present
      const cleanBase64 = image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

      const response = await ai.models.generateContent({
        model: MODEL_IMAGE,
        contents: {
          parts: [
            { inlineData: { mimeType, data: cleanBase64 } },
            { text: prompt }
          ]
        },
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return c.json({
            success: true,
            image: `data:image/png;base64,${part.inlineData.data}`
          });
        }
      }

      return c.json({
        success: false,
        error: 'No edited image generated'
      }, 500);
    } catch (error) {
      console.error('Image Edit Error:', error);
      return c.json({
        success: false,
        error: 'Image editing failed'
      }, 500);
    }
  }
);

export default app;
