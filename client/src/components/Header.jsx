import { Briefcase, Download, Plus, Moon, Sun } from 'lucide-react';

export function Header({ onAdd, onExport, canExport, theme, onToggleTheme }) {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Briefcase size={18} />
          </div>
          <div>
            <h1 className="brand-title">JobTrack</h1>
            <p className="brand-subtitle">Application pipeline</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onExport}
            disabled={!canExport}
            title="Export visible applications to CSV"
          >
            <Download size={15} />
            <span className="hide-mobile">Export CSV</span>
          </button>

          <button type="button" className="btn btn-primary" onClick={onAdd}>
            <Plus size={16} />
            <span>Add Application</span>
          </button>
        </div>
      </div>
    </header>
  );
}
