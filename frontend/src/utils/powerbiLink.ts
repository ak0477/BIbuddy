import type { ConnectedReport } from '../types';

function extractGuid(value: string): string | null {
  const match = value.match(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/);
  return match ? match[0] : null;
}

export function parsePowerBIReportLink(input: string): ConnectedReport {
  const raw = input.trim();
  if (!raw) throw new Error('Paste a Power BI report link');

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error('That does not look like a valid URL');
  }

  const reportIdFromQuery = extractGuid(url.searchParams.get('reportId') || '');
  const groupIdFromQuery = extractGuid(url.searchParams.get('groupId') || '');

  // Common pattern: https://app.powerbi.com/groups/{groupId}/reports/{reportId}/...
  const pathGuids = url.pathname
    .split('/')
    .map((seg) => extractGuid(seg))
    .filter((x): x is string => Boolean(x));

  const groupIdFromPath = pathGuids[0] ?? null;
  const reportIdFromPath = pathGuids[1] ?? null;

  const groupId = groupIdFromQuery || groupIdFromPath;
  const reportId = reportIdFromQuery || reportIdFromPath;

  if (!groupId || !reportId) {
    throw new Error('Could not find groupId/reportId in that link');
  }

  const embedUrl = `https://app.powerbi.com/reportEmbed?groupId=${encodeURIComponent(groupId)}&reportId=${encodeURIComponent(reportId)}`;

  return { groupId, reportId, embedUrl };
}

