import { Router, Request, Response } from 'express';
import { getReports, getReport, getEmbedToken, getReportPages } from '../services/powerbi.service';

export const reportsRoutes = Router();

/**
 * GET /api/reports
 * List all reports in the workspace
 */
reportsRoutes.get('/', async (_req: Request, res: Response) => {
  try {
    const reports = await getReports();
    res.json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

/**
 * GET /api/reports/:id
 * Get a specific report
 */
reportsRoutes.get('/:id', async (req: Request, res: Response) => {
  try {
    const report = await getReport(req.params.id);
    res.json(report);
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

/**
 * GET /api/reports/:id/embed
 * Get embed configuration for a report
 */
reportsRoutes.get('/:id/embed', async (req: Request, res: Response) => {
  try {
    const [report, embedToken] = await Promise.all([
      getReport(req.params.id),
      getEmbedToken(req.params.id),
    ]);
    
    res.json({
      reportId: report.id,
      embedUrl: report.embedUrl,
      accessToken: embedToken.token,
      expiration: embedToken.expiration,
    });
  } catch (error) {
    console.error('Error getting embed config:', error);
    res.status(500).json({ error: 'Failed to get embed configuration' });
  }
});

/**
 * GET /api/reports/:id/pages
 * Get pages in a report
 */
reportsRoutes.get('/:id/pages', async (req: Request, res: Response) => {
  try {
    const pages = await getReportPages(req.params.id);
    res.json(pages);
  } catch (error) {
    console.error('Error fetching pages:', error);
    res.status(500).json({ error: 'Failed to fetch report pages' });
  }
});
