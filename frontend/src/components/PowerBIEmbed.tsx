import { useEffect, useRef, useCallback, useState } from 'react';
import * as pbi from 'powerbi-client';
import { useAppStore } from '../stores/app.store';

interface PowerBIEmbedProps {
  reportId: string;
  embedUrl: string;
  getAccessToken: () => Promise<string>;
}

export function PowerBIEmbed({ reportId, embedUrl, getAccessToken }: PowerBIEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<pbi.Report | null>(null);
  const { setSelectedVisual, setShowInsights } = useAppStore();
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setAccessToken(null);

    getAccessToken()
      .then((token) => {
        if (cancelled) return;
        setAccessToken(token);
        setIsLoading(false);
      })
      .catch((e: unknown) => {
        console.error('Failed to acquire Power BI access token:', e);
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Failed to acquire access token');
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [getAccessToken, reportId]);

  // Handle visual selection
  const handleVisualClicked = useCallback((event: any) => {
    const visual = event.detail.visual;
    
    if (!visual || !reportRef.current) return;

    // Get the visual's data
    reportRef.current.getActivePage().then(page => {
      page.getVisuals().then(visuals => {
        const clickedVisual = visuals.find((v: any) => v.name === visual.name);
        
        if (clickedVisual) {
          // Export the visual's data
          clickedVisual.exportData(pbi.models.ExportDataType.Summarized)
            .then((result: any) => {
              const visualData = {
                name: visual.name,
                title: visual.title || 'Untitled Visual',
                type: visual.type,
                data: parseExportedData(result.data),
              };
              
              setSelectedVisual(visualData);
              setShowInsights(true);
            })
            .catch((err: any) => {
              console.error('Failed to export visual data:', err);
              // Still show the panel, but without data
              setSelectedVisual({
                name: visual.name,
                title: visual.title || 'Untitled Visual',
                type: visual.type,
                data: [],
              });
              setShowInsights(true);
            });
        }
      });
    });
  }, [setSelectedVisual, setShowInsights]);

  // Initialize Power BI embed
  useEffect(() => {
    if (!accessToken || !containerRef.current) return;

    const powerbi = new pbi.service.Service(
      pbi.factories.hpmFactory,
      pbi.factories.wpmpFactory,
      pbi.factories.routerFactory
    );

    const config: pbi.IEmbedConfiguration = {
      type: 'report',
      id: reportId,
      embedUrl,
      accessToken,
      tokenType: pbi.models.TokenType.Aad,
      settings: {
        panes: {
          filters: { visible: false },
          pageNavigation: { visible: true },
        },
        background: pbi.models.BackgroundType.Transparent,
      },
    };

    const report = powerbi.embed(containerRef.current, config) as pbi.Report;
    reportRef.current = report;

    report.on('visualClicked', handleVisualClicked);

    return () => {
      report.off('visualClicked', handleVisualClicked);
      powerbi.reset(containerRef.current!);
    };
  }, [accessToken, embedUrl, handleVisualClicked, reportId]);

  if (isLoading) {
    return (
      <div className="powerbi-container">
        <div className="loading" style={{ height: '100%' }}>
          <div className="spinner" />
          <span>Loading report...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="powerbi-container">
        <div className="empty-state">
          <div className="empty-state-icon empty-state-icon--error" aria-hidden />
          <h2>Failed to Load Report</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="powerbi-container">
      <div 
        ref={containerRef} 
        className="powerbi-embed"
        style={{ minHeight: '500px' }}
      />
    </div>
  );
}

/**
 * Parse CSV-like exported data from Power BI
 */
function parseExportedData(csvData: string): Record<string, unknown>[] {
  if (!csvData) return [];
  
  const lines = csvData.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const rows: Record<string, unknown>[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    const row: Record<string, unknown> = {};
    
    headers.forEach((header, idx) => {
      const value = values[idx];
      // Try to parse numbers
      const num = parseFloat(value);
      row[header] = isNaN(num) ? value : num;
    });
    
    rows.push(row);
  }
  
  return rows;
}
