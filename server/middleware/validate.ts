import type { Context, Next } from 'hono';
import { z } from 'zod';

export function validateBody<T extends z.ZodSchema>(schema: T) {
  return async (c: Context, next: Next) => {
    try {
      const body = await c.req.json();
      const result = schema.safeParse(body);

      if (!result.success) {
        return c.json({
          error: 'Validation failed',
          details: result.error.issues.map(issue => ({
            path: issue.path.join('.'),
            message: issue.message
          }))
        }, 400);
      }

      // Attach validated data to context
      c.set('validatedBody', result.data);
      await next();
    } catch (e) {
      return c.json({
        error: 'Invalid JSON body'
      }, 400);
    }
  };
}

// Helper to get validated body from context
export function getValidatedBody<T>(c: Context): T {
  return c.get('validatedBody') as T;
}
