import { Hono } from 'hono';
import { GoogleGenAI, Content, Part } from '@google/genai';
import { createRateLimiter } from '../middleware/rateLimit';
import { validateBody, getValidatedBody } from '../middleware/validate';
import {
  chatRequestSchema,
  searchRequestSchema,
  deepProtocolRequestSchema,
  type ChatRequest,
  type SearchRequest,
  type DeepProtocolRequest
} from '../schemas';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
const MODEL_CHAT = process.env.GEMINI_CHAT_MODEL || 'gemini-2.5-flash-preview-05-20';
const MODEL_SEARCH = process.env.GEMINI_SEARCH_MODEL || MODEL_CHAT;

const app = new Hono();

// POST /api/chat - Chat with ORACLE
app.post(
  '/',
  createRateLimiter('chat'),
  validateBody(chatRequestSchema),
  async (c) => {
    const { history, message } = getValidatedBody<ChatRequest>(c);

    try {
      // Convert app history to Gemini Content format
      const contents: Content[] = history
        .filter(m => m.type !== 'status' && m.type !== 'protocol')
        .map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }] as Part[]
        }));

      // Add the new message
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: MODEL_CHAT,
        contents: contents,
        config: {
          systemInstruction: `You are ORACLE, an advanced bio-AI from NGX Labs.
          Be helpful, scientific, but slightly cryptic/futuristic.
          Keep answers concise unless asked for detail.
          Respond in Spanish unless the user writes in English.
          You specialize in bio-optimization, circadian biology, and human performance.`
        }
      });

      return c.json({
        success: true,
        text: response.text || '...'
      });
    } catch (error) {
      console.error('Chat Error:', error);
      return c.json({
        success: false,
        text: 'Connection unstable. Re-aligning neural link...'
      }, 500);
    }
  }
);

// POST /api/chat/search - Search with Google grounding
app.post(
  '/search',
  createRateLimiter('search'),
  validateBody(searchRequestSchema),
  async (c) => {
    const { query } = getValidatedBody<SearchRequest>(c);

    try {
      const response = await ai.models.generateContent({
        model: MODEL_SEARCH,
        contents: query,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      return c.json({
        success: true,
        text: response.text || 'No data found.',
        sources: sources.map((chunk: any) => ({
          title: chunk.web?.title,
          uri: chunk.web?.uri
        }))
      });
    } catch (error) {
      console.error('Search Error:', error);
      return c.json({
        success: false,
        text: 'Search uplink offline.',
        sources: []
      }, 500);
    }
  }
);

// POST /api/chat/protocol - Generate deep protocol with thinking
app.post(
  '/protocol',
  createRateLimiter('protocol'),
  validateBody(deepProtocolRequestSchema),
  async (c) => {
    const { userData } = getValidatedBody<DeepProtocolRequest>(c);

    try {
      const prompt = `Generate a highly detailed, scientific, step-by-step bio-optimization protocol for a user with:
      Sleep: ${userData.sleep}h
      Stress: ${userData.stress}/10
      Nutrition: ${userData.nutrition}
      Activity: ${userData.activity}
      Focus: ${userData.focus}

      Focus on:
      1. Molecular mechanisms and circadian biology
      2. Specific supplement stacks with dosages
      3. Behavioral interventions with timing
      4. Expected outcomes and timeline

      Be specific, scientific, and actionable. Respond in Spanish.`;

      const response = await ai.models.generateContent({
        model: MODEL_CHAT,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 16384 }
        }
      });

      return c.json({
        success: true,
        protocol: response.text || 'Protocol generation failed.'
      });
    } catch (error) {
      console.error('Protocol Error:', error);
      return c.json({
        success: false,
        protocol: 'Neural overload. Computational budget exceeded.'
      }, 500);
    }
  }
);

export default app;
