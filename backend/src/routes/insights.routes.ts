import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { generateInsight, streamInsight, askFollowUp } from '../services/deepseek.service';

export const insightsRoutes = Router();

// Validation schemas
const insightRequestSchema = z.object({
  visualType: z.string(),
  visualTitle: z.string(),
  data: z.array(z.record(z.unknown())),
  columns: z.array(z.object({
    name: z.string(),
    type: z.string(),
  })),
  filters: z.record(z.unknown()).optional(),
  domain: z.string().optional(),
  question: z.string().optional(),
});

const followUpSchema = z.object({
  originalContext: z.string(),
  question: z.string(),
});

/**
 * POST /api/insights/generate
 * Generate insights for a visualization
 */
insightsRoutes.post('/generate', async (req: Request, res: Response) => {
  try {
    const body = insightRequestSchema.parse(req.body);
    const insight = await generateInsight(body);
    res.json(insight);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid request', details: error.errors });
      return;
    }
    console.error('Insight generation error:', error);
    res.status(500).json({ error: 'Failed to generate insights' });
  }
});

/**
 * POST /api/insights/stream
 * Stream insights in real-time (Server-Sent Events)
 */
insightsRoutes.post('/stream', async (req: Request, res: Response) => {
  try {
    const body = insightRequestSchema.parse(req.body);
    
    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    // Stream the response
    for await (const chunk of streamInsight(body)) {
      res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid request', details: error.errors });
      return;
    }
    console.error('Stream error:', error);
    res.status(500).json({ error: 'Failed to stream insights' });
  }
});

/**
 * POST /api/insights/followup
 * Ask a follow-up question about an insight
 */
insightsRoutes.post('/followup', async (req: Request, res: Response) => {
  try {
    const body = followUpSchema.parse(req.body);
    const response = await askFollowUp(body.originalContext, body.question);
    res.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid request', details: error.errors });
      return;
    }
    console.error('Follow-up error:', error);
    res.status(500).json({ error: 'Failed to process follow-up' });
  }
});
