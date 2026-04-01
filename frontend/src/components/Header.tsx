import { useAppStore } from '../stores/app.store';
import { useAuthStore } from '../stores/auth.store';

interface HeaderProps {
  onSelectReport: () => void;
}

export function Header({ onSelectReport }: HeaderProps) {
  const { selectedReport, showInsights, toggleInsights } = useAppStore();
  const { account, isInitializing, login, logout } = useAuthStore();

  return (
    <header className="header">
      <div className="header-logo">
        <span>BIbuddy</span>
      </div>
      
      <div className="header-actions">
        {!isInitializing && (
          account ? (
            <button className="btn btn-ghost" onClick={logout} title={account.username}>
              Sign out
            </button>
          ) : (
            <button className="btn btn-secondary" onClick={login}>
              Sign in
            </button>
          )
        )}

        {selectedReport && (
          <>
            <button 
              className="btn btn-ghost"
              onClick={onSelectReport}
            >
              {selectedReport.name || 'Selected report'}
            </button>
            
            <button
              className={`btn ${showInsights ? 'btn-primary' : 'btn-secondary'}`}
              onClick={toggleInsights}
              title={showInsights ? 'Hide insights' : 'Show insights'}
            >
              Insights
            </button>
          </>
        )}
      </div>
    </header>
  );
}
