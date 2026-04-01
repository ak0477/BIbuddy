import { Router, Request, Response } from 'express';

export const authRoutes = Router();

/**
 * GET /api/auth/status
 * Check authentication status
 * 
 * Note: For the MVP, we use service principal auth (app-only)
 * which doesn't require user login. This endpoint is for 
 * future user-delegated auth if needed.
 */
authRoutes.get('/status', (_req: Request, res: Response) => {
  res.json({
    authenticated: true,
    type: 'service-principal',
    message: 'Using app-only authentication',
  });
});

/**
 * GET /api/auth/config
 * Return client-side auth configuration
 * 
 * This returns the non-secret config needed for
 * the frontend to initialize MSAL if we switch to
 * user-delegated auth later.
 */
authRoutes.get('/config', (_req: Request, res: Response) => {
  res.json({
    // Only return public configuration
    // Client ID is public, client secret is never exposed
    message: 'User authentication not required for this version',
  });
});
