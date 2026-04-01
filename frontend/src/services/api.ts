import type { Report, EmbedConfig, InsightRequest, InsightResponse } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * API client for BIbuddy backend
 */
export const api = {
  /**
   * Get all reports in the workspace
   */
  async getReports(): Promise<Report[]> {
    const res = await fetch(`${API_BASE}/api/reports`);
    if (!res.ok) throw new Error('Failed to fetch reports');
    return res.json();
  },

  /**
   * Get embed configuration for a report
   */
  async getEmbedConfig(reportId: string): Promise<EmbedConfig> {
    const res = await fetch(`${API_BASE}/api/reports/${reportId}/embed`);
    if (!res.ok) throw new Error('Failed to get embed config');
    return res.json();
  },

  /**
   * Generate insights (non-streaming)
   */
  async generateInsights(request: InsightRequest): Promise<InsightResponse> {
    const res = await fetch(`${API_BASE}/api/insights/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!res.ok) throw new Error('Failed to generate insights');
    return res.json();
  },

  /**
   * Stream insights (SSE)
   */
  async streamInsights(request: InsightRequest): Promise<Response> {
    const res = await fetch(`${API_BASE}/api/insights/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!res.ok) throw new Error('Failed to stream insights');
    return res;
  },

  /**
   * Ask a follow-up question
   */
  async askFollowUp(originalContext: string, question: string): Promise<InsightResponse> {
    const res = await fetch(`${API_BASE}/api/insights/followup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalContext, question }),
    });
    if (!res.ok) throw new Error('Failed to process follow-up');
    return res.json();
  },
};
