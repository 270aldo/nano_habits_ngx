import { Hono } from 'hono';
import { validateBody, getValidatedBody } from '../middleware/validate';
import { leadCaptureSchema, type LeadCapture } from '../schemas';
import { storeLead, findLeadByEmail, leadStats } from '../storage';

const app = new Hono();

// POST /api/leads - Capture a new lead
app.post(
  '/',
  validateBody(leadCaptureSchema),
  async (c) => {
    const data = getValidatedBody<LeadCapture>(c);

    // Check if email already exists
    const existing = await findLeadByEmail(data.email);
    if (existing) {
      return c.json({
        success: true,
        message: 'Lead already exists',
        id: existing.id
      });
    }

    const id = crypto.randomUUID();
    const lead = {
      id,
      ...data,
      createdAt: new Date().toISOString()
    };

    await storeLead(lead);

    console.log(`[LEAD] New lead captured: ${data.email}`);

    return c.json({
      success: true,
      message: 'Lead captured successfully',
      id
    });
  }
);

// GET /api/leads/stats - Get lead statistics (admin endpoint)
app.get('/stats', async (c) => {
  const stats = await leadStats();
  return c.json(stats);
});

export default app;
