import { z } from 'zod';

// --- User Data Schema (from TruthLog) ---
export const userDataSchema = z.object({
  sleep: z.number().min(3).max(10),
  stress: z.number().min(1).max(10),
  nutrition: z.enum(['Procesada/Rápida', 'Promedio', 'Balanceada', 'Bio-Hack/Limpia']),
  activity: z.enum(['Sedentario', 'Moderado', 'Activo (3x/sem)', 'Atleta (5x+/sem)']),
  focus: z.enum(['Niebla Mental', 'Disperso', 'Funcional', 'Laser Focus'])
});

export type UserData = z.infer<typeof userDataSchema>;

// --- Image Analysis Request ---
export const analyzeImageSchema = z.object({
  image: z.string().min(100), // Base64 encoded image
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']).default('image/jpeg')
});

export type AnalyzeImageRequest = z.infer<typeof analyzeImageSchema>;

// --- Chat Message Schema ---
export const messageSchema = z.object({
  role: z.enum(['user', 'agent']),
  text: z.string().min(1).max(10000),
  type: z.enum(['status', 'protocol', 'message']).optional(),
  action: z.boolean().optional()
});

export type Message = z.infer<typeof messageSchema>;

// --- Chat Request ---
export const chatRequestSchema = z.object({
  history: z.array(messageSchema).max(50), // Limit conversation history
  message: z.string().min(1).max(2000)
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

// --- Search Request ---
export const searchRequestSchema = z.object({
  query: z.string().min(3).max(500)
});

export type SearchRequest = z.infer<typeof searchRequestSchema>;

// --- Deep Protocol Request ---
export const deepProtocolRequestSchema = z.object({
  userData: userDataSchema
});

export type DeepProtocolRequest = z.infer<typeof deepProtocolRequestSchema>;

// --- Image Generation Request ---
export const imageGenerationSchema = z.object({
  prompt: z.string().min(10).max(1000),
  size: z.enum(['1K', '2K', '4K']).default('1K'),
  aspectRatio: z.enum(['1:1', '16:9', '9:16', '3:4', '4:3']).default('1:1')
});

export type ImageGenerationRequest = z.infer<typeof imageGenerationSchema>;

// --- Image Edit Request ---
export const imageEditSchema = z.object({
  image: z.string().min(100), // Base64 encoded image
  prompt: z.string().min(5).max(500),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']).default('image/jpeg')
});

export type ImageEditRequest = z.infer<typeof imageEditSchema>;

// --- Lead Capture Schema ---
export const leadCaptureSchema = z.object({
  email: z.string().email(),
  userData: userDataSchema.optional(),
  bioAnalysis: z.string().optional()
});

export type LeadCapture = z.infer<typeof leadCaptureSchema>;

// --- Result Schema (for deep links) ---
export const resultSchema = z.object({
  id: z.string(),
  email: z.string().email().optional(),
  userData: userDataSchema,
  bioAnalysis: z.string().optional(),
  bioAgeDecay: z.number(),
  bioAgeOptimized: z.number(),
  imageDecay: z.string().optional(),
  imageOptimized: z.string().optional(),
  createdAt: z.string().datetime(),
  shareCount: z.number().optional()
});

export type Result = z.infer<typeof resultSchema>;
