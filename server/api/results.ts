import { Hono } from 'hono';
import { nanoid } from 'nanoid';
import { validateBody, getValidatedBody } from '../middleware/validate';
import { resultSchema, userDataSchema, type Result, type UserData } from '../schemas';
import { z } from 'zod';
import { storeResult, getResultById, incrementShareCount } from '../storage';

const app = new Hono();

// Schema for creating a result
const createResultSchema = z.object({
  email: z.string().email().optional(),
  userData: userDataSchema,
  bioAnalysis: z.string().optional(),
  bioAgeDecay: z.number(),
  bioAgeOptimized: z.number(),
  imageDecay: z.string().optional(),
  imageOptimized: z.string().optional(),
  shareCount: z.number().optional().default(0)
});

type CreateResultRequest = z.infer<typeof createResultSchema>;

// POST /api/results - Create a shareable result
app.post(
  '/',
  validateBody(createResultSchema),
  async (c) => {
    const data = getValidatedBody<CreateResultRequest>(c);

    const id = nanoid(10); // Short, URL-friendly ID
    const result: Result = {
      id,
      ...data,
      shareCount: data.shareCount ?? 0,
      createdAt: new Date().toISOString()
    };

    await storeResult(result);

    console.log(`[RESULT] New result created: ${id}`);

    return c.json({
      success: true,
      id,
      shareUrl: `/r/${id}`
    });
  }
);

// GET /api/results/:id - Get a result by ID (for deep links)
app.get('/:id', async (c) => {
  const id = c.req.param('id');
  const result = await getResultById(id);

  if (!result) {
    return c.json({
      success: false,
      error: 'Result not found'
    }, 404);
  }

  // Increment view count (if we add it later)

  return c.json({
    success: true,
    result: {
      id: result.id,
      userData: result.userData,
      bioAnalysis: result.bioAnalysis,
      bioAgeDecay: result.bioAgeDecay,
      bioAgeOptimized: result.bioAgeOptimized,
      imageDecay: result.imageDecay,
      imageOptimized: result.imageOptimized,
      shareCount: result.shareCount || 0,
      // Don't expose email in public endpoint
      createdAt: result.createdAt
    }
  });
});

// POST /api/results/:id/share - Track share action
app.post('/:id/share', async (c) => {
  const id = c.req.param('id');
  const result = await getResultById(id);

  if (!result) {
    return c.json({ success: false }, 404);
  }

  await incrementShareCount(id);
  console.log(`[SHARE] Result ${id} was shared`);

  return c.json({ success: true });
});

export default app;
