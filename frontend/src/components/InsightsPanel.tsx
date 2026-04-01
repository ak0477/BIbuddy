import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../stores/app.store';
import { api } from '../services/api';
import type { VisualData } from '../types';

interface InsightsPanelProps {
  visual: VisualData | null;
}

const DOMAINS = [
  { id: 'general', label: 'General' },
  { id: 'finance', label: 'Finance' },
  { id: 'sales', label: 'Sales' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'operations', label: 'Ops' },
  { id: 'hr', label: 'HR' },
];

export function InsightsPanel({ visual }: InsightsPanelProps) {
  const { setShowInsights } = useAppStore();
  const [domain, setDomain] = useState('general');
  const [insight, setInsight] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [question, setQuestion] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visual || visual.data.length === 0) {
      setInsight('');
      return;
    }

    generateInsights();
  }, [visual, domain]);

  const generateInsights = async () => {
    if (!visual) return;

    setIsLoading(true);
    setInsight('');

    try {
      const response = await api.streamInsights({
        visualType: visual.type,
        visualTitle: visual.title,
        data: visual.data,
        columns: Object.keys(visual.data[0] || {}).map(name => ({
          name,
          type: typeof visual.data[0][name] === 'number' ? 'number' : 'string',
        })),
        domain,
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                fullContent += parsed.content;
                setInsight(fullContent);
              }
            } catch {}
          }
        }
      }
    } catch (error) {
      console.error('Failed to generate insights:', error);
      setInsight('Failed to generate insights. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollowUp = async () => {
    if (!question.trim() || !insight) return;

    setIsLoading(true);

    try {
      const response = await api.askFollowUp(insight, question);
      setInsight(prev => prev + '\n\n---\n\n**Follow-up:** ' + question + '\n\n' + response.content);
      setQuestion('');
    } catch (error) {
      console.error('Failed to process follow-up:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <aside className="insights-panel">
      <div className="insights-header">
        <h3>Insights</h3>
        <button 
          className="btn btn-icon btn-ghost"
          onClick={() => setShowInsights(false)}
        >
          ✕
        </button>
      </div>

      {!visual ? (
        <div className="insights-empty">
          <div className="insights-empty-icon" aria-hidden />
          <p>Click on any chart or visual to get AI-powered insights</p>
        </div>
      ) : (
        <>
          <div style={{ 
            padding: 'var(--space-md) var(--space-lg)',
            borderBottom: '1px solid var(--color-border-light)',
          }}>
            <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
              Analyzing
            </div>
            <div style={{ fontWeight: 500 }}>{visual.title}</div>
            
            <div className="domain-selector" style={{ marginTop: 'var(--space-md)' }}>
              {DOMAINS.map(d => (
                <button
                  key={d.id}
                  className={`domain-chip ${domain === d.id ? 'active' : ''}`}
                  onClick={() => setDomain(d.id)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="insights-content" ref={contentRef}>
            {visual.data.length === 0 ? (
              <div className="insights-empty">
                <p>No data available for this visual. Try selecting a different chart.</p>
              </div>
            ) : insight ? (
              <div className="insight-card">
                <div 
                  className="insight-content"
                  dangerouslySetInnerHTML={{ __html: formatMarkdown(insight) }}
                />
                {isLoading && <span className="streaming-dot" />}
              </div>
            ) : isLoading ? (
              <div className="loading">
                <div className="spinner" />
                <span>Analyzing data...</span>
              </div>
            ) : null}

            {insight && !isLoading && (
              <div className="question-input">
                <input
                  type="text"
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleFollowUp()}
                  placeholder="Ask a follow-up..."
                />
                <button 
                  className="btn btn-primary"
                  onClick={handleFollowUp}
                  disabled={!question.trim()}
                >
                  Ask
                </button>
              </div>
            )}
          </div>

          {insight && !isLoading && (
            <div style={{ 
              padding: 'var(--space-md) var(--space-lg)',
              borderTop: '1px solid var(--color-border-light)',
            }}>
              <button 
                className="btn btn-secondary" 
                style={{ width: '100%' }}
                onClick={generateInsights}
              >
                Regenerate
              </button>
            </div>
          )}
        </>
      )}
    </aside>
  );
}

function formatMarkdown(text: string): string {
  return text
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/^\- (.*$)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/^\d+\. (.*$)/gm, '<li>$1</li>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^(.*)$/, '<p>$1</p>')
    .replace(/<p><\/p>/g, '')
    .replace(/<p><h/g, '<h')
    .replace(/<\/h(\d)><\/p>/g, '</h$1>');
}
