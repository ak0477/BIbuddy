import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PowerBIEmbed } from './components/PowerBIEmbed';
import { InsightsPanel } from './components/InsightsPanel';
import { Header } from './components/Header';
import { useAppStore } from './stores/app.store';
import { useAuthStore } from './stores/auth.store';
import { parsePowerBIReportLink } from './utils/powerbiLink';
import './styles/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

export default function App() {
  const { selectedReport, selectedVisual, showInsights } = useAppStore();
  const { init, isInitializing, account, getPowerBIAccessToken } = useAuthStore();
  const [link, setLink] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    void init();
  }, [init]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="app">
        <Header onSelectReport={() => {}} />
        
        <main className="main">
          <div className="content">
            {selectedReport ? (
              <PowerBIEmbed
                reportId={selectedReport.reportId}
                embedUrl={selectedReport.embedUrl}
                getAccessToken={getPowerBIAccessToken}
              />
            ) : (
              <EmptyState
                link={link}
                setLink={setLink}
                linkError={linkError}
                isInitializing={isInitializing}
                isSignedIn={Boolean(account)}
                onConnect={() => {
                  try {
                    setLinkError(null);
                    const parsed = parsePowerBIReportLink(link);
                    useAppStore.getState().setSelectedReport({
                      ...parsed,
                      name: 'Pasted report',
                    });
                  } catch (e: unknown) {
                    setLinkError(e instanceof Error ? e.message : 'Invalid link');
                  }
                }}
              />
            )}
          </div>

          {showInsights && (
            <InsightsPanel visual={selectedVisual} />
          )}
        </main>
      </div>
    </QueryClientProvider>
  );
}

function EmptyState(props: {
  link: string;
  setLink: (v: string) => void;
  linkError: string | null;
  isInitializing: boolean;
  isSignedIn: boolean;
  onConnect: () => void;
}) {
  const { link, setLink, linkError, isInitializing, isSignedIn, onConnect } = props;

  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden />
      <h2>Welcome to BIbuddy</h2>
      <p>Paste a Power BI report link, then sign in to load it</p>

      <div style={{ width: '100%', maxWidth: 520, display: 'flex', gap: 'var(--space-sm)' }}>
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://app.powerbi.com/groups/.../reports/..."
          style={{
            flex: 1,
            padding: 'var(--space-sm) var(--space-md)',
            fontSize: '0.9375rem',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
          }}
        />
        <button className="btn btn-primary" onClick={onConnect} disabled={!isSignedIn || isInitializing}>
          Connect
        </button>
      </div>

      {!isSignedIn && !isInitializing && (
        <p style={{ marginTop: 'var(--space-md)', color: 'var(--color-text-secondary)' }}>
          Sign in first, then click Connect.
        </p>
      )}

      {linkError && (
        <p style={{ marginTop: 'var(--space-md)', color: 'var(--color-error)' }}>
          {linkError}
        </p>
      )}
    </div>
  );
}
