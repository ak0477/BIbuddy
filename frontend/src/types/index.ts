/**
 * BIbuddy Type Definitions
 */

// Power BI Types
export interface Report {
  id: string;
  name: string;
  embedUrl: string;
  datasetId?: string;
}

export interface ConnectedReport {
  reportId: string;
  groupId: string;
  embedUrl: string;
  name?: string;
}

export interface EmbedConfig {
  reportId: string;
  embedUrl: string;
  accessToken: string;
  expiration: string;
}

export interface VisualData {
  name: string;
  title: string;
  type: string;
  data: Record<string, unknown>[];
}

// Insight Types
export interface InsightRequest {
  visualType: string;
  visualTitle: string;
  data: Record<string, unknown>[];
  columns: { name: string; type: string }[];
  filters?: Record<string, unknown>;
  domain?: string;
  question?: string;
}

export interface InsightResponse {
  content: string;
  tokensUsed: number;
  model: string;
  generatedAt: string;
}

// Domain Types
export type BusinessDomain = 
  | 'general'
  | 'finance'
  | 'sales'
  | 'marketing'
  | 'operations'
  | 'hr';
