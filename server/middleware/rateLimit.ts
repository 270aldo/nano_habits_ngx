import type { Context, Next } from 'hono';

// Simple in-memory rate limiter (for production use Upstash Redis)
const requestCounts = new Map<string, { count: number; resetTime: number }>();

const WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_REQUESTS_PER_WINDOW: Record<string, number> = {
  analyze: 10,    // 10 image analyses per day
  chat: 100,      // 100 chat messages per day
  search: 20,     // 20 searches per day
  protocol: 5,    // 5 deep protocols per day
  imageGen: 5,    // 5 image generations per day
  imageEdit: 10,  // 10 image edits per day
  default: 50     // Default limit
};

function getClientIP(c: Context): string {
  return c.req.header('x-forwarded-for')?.split(',')[0] ||
         c.req.header('x-real-ip') ||
         'unknown';
}

export function createRateLimiter(endpoint: string) {
  const maxRequests = MAX_REQUESTS_PER_WINDOW[endpoint] || MAX_REQUESTS_PER_WINDOW.default;

  return async (c: Context, next: Next) => {
    const ip = getClientIP(c);
    const key = `${ip}:${endpoint}`;
    const now = Date.now();

    let record = requestCounts.get(key);

    // Reset if window expired
    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + WINDOW_MS };
      requestCounts.set(key, record);
    }

    // Check limit
    if (record.count >= maxRequests) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      return c.json({
        error: 'Rate limit exceeded',
        message: `Too many requests. Try again in ${Math.ceil(retryAfter / 3600)} hours.`,
        retryAfter
      }, 429);
    }

    // Increment counter
    record.count++;

    // Add headers
    c.header('X-RateLimit-Limit', maxRequests.toString());
    c.header('X-RateLimit-Remaining', (maxRequests - record.count).toString());
    c.header('X-RateLimit-Reset', Math.ceil(record.resetTime / 1000).toString());

    await next();
  };
}

// Cleanup old entries periodically (every hour)
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of requestCounts.entries()) {
    if (now > record.resetTime) {
      requestCounts.delete(key);
    }
  }
}, 60 * 60 * 1000);
