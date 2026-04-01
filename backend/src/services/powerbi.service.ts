import { ConfidentialClientApplication } from '@azure/msal-node';
import { config } from '../config/env';

// MSAL configuration for Azure AD
const msalConfig = {
  auth: {
    clientId: config.AZURE_CLIENT_ID ?? '',
    clientSecret: config.AZURE_CLIENT_SECRET ?? '',
    authority: `https://login.microsoftonline.com/${config.AZURE_TENANT_ID ?? ''}`,
  },
};

const cca = new ConfidentialClientApplication(msalConfig);

const POWERBI_API = 'https://api.powerbi.com/v1.0/myorg';
const POWERBI_SCOPE = 'https://analysis.windows.net/powerbi/api/.default';

// Token cache (simple in-memory, replace with Redis in production)
let tokenCache: { token: string; expiresAt: number } | null = null;

/**
 * Get access token for Power BI API
 */
async function getAccessToken(): Promise<string> {
  if (!config.AZURE_TENANT_ID || !config.AZURE_CLIENT_ID || !config.AZURE_CLIENT_SECRET) {
    throw new Error('Power BI service-principal auth is not configured (missing AZURE_* env vars)');
  }

  // Check cache
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60000) {
    return tokenCache.token;
  }

  const result = await cca.acquireTokenByClientCredential({
    scopes: [POWERBI_SCOPE],
  });

  if (!result?.accessToken) {
    throw new Error('Failed to acquire Power BI access token');
  }

  // Cache the token
  tokenCache = {
    token: result.accessToken,
    expiresAt: result.expiresOn?.getTime() || Date.now() + 3600000,
  };

  return result.accessToken;
}

/**
 * Make authenticated request to Power BI API
 */
async function pbiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  
  const response = await fetch(`${POWERBI_API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Power BI API error: ${response.status} - ${error}`);
  }

  return (await response.json()) as T;
}

// Types
export interface Report {
  id: string;
  name: string;
  embedUrl: string;
  datasetId: string;
}

export interface EmbedToken {
  token: string;
  tokenId: string;
  expiration: string;
}

export interface Page {
  name: string;
  displayName: string;
  order: number;
}

/**
 * Get all reports in the workspace
 */
export async function getReports(): Promise<Report[]> {
  const workspaceId = config.POWERBI_WORKSPACE_ID;
  if (!workspaceId) throw new Error('Missing POWERBI_WORKSPACE_ID');
  const response = await pbiRequest<{ value: Report[] }>(
    `/groups/${workspaceId}/reports`
  );
  return response.value;
}

/**
 * Get a specific report
 */
export async function getReport(reportId: string): Promise<Report> {
  const workspaceId = config.POWERBI_WORKSPACE_ID;
  if (!workspaceId) throw new Error('Missing POWERBI_WORKSPACE_ID');
  return pbiRequest<Report>(`/groups/${workspaceId}/reports/${reportId}`);
}

/**
 * Get embed token for a report
 */
export async function getEmbedToken(reportId: string): Promise<EmbedToken> {
  const workspaceId = config.POWERBI_WORKSPACE_ID;
  if (!workspaceId) throw new Error('Missing POWERBI_WORKSPACE_ID');
  return pbiRequest<EmbedToken>(
    `/groups/${workspaceId}/reports/${reportId}/GenerateToken`,
    {
      method: 'POST',
      body: JSON.stringify({ accessLevel: 'View' }),
    }
  );
}

/**
 * Get pages in a report
 */
export async function getReportPages(reportId: string): Promise<Page[]> {
  const workspaceId = config.POWERBI_WORKSPACE_ID;
  if (!workspaceId) throw new Error('Missing POWERBI_WORKSPACE_ID');
  const response = await pbiRequest<{ value: Page[] }>(
    `/groups/${workspaceId}/reports/${reportId}/pages`
  );
  return response.value;
}

/**
 * Export data from a visual
 * Note: This requires the visual to support data export
 */
export async function exportVisualData(
  reportId: string,
  pageName: string,
  visualName: string
): Promise<{ data: Record<string, unknown>[]; columns: { name: string; type: string }[] }> {
  const workspaceId = config.POWERBI_WORKSPACE_ID;
  if (!workspaceId) throw new Error('Missing POWERBI_WORKSPACE_ID');
  
  // This endpoint may require Premium capacity
  // For free tier, data is extracted client-side via Power BI JS SDK
  const response = await pbiRequest<any>(
    `/groups/${workspaceId}/reports/${reportId}/pages/${pageName}/visuals/${visualName}/exportData`,
    { method: 'POST' }
  );
  
  return response;
}
