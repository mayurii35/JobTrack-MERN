import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import { useDebounce } from '../hooks/useDebounce';
import { exportApplicationsToCsv } from '../utils/formatters';
import { Header } from '../components/Header';
import { StatsCards } from '../components/StatsCards';
import { StatusDistributionBar } from '../components/StatusDistributionBar';
import { AnalyticsSection } from '../components/AnalyticsSection';
import { FilterBar } from '../components/FilterBar';
import { ApplicationTable } from '../components/ApplicationTable';
import { ApplicationCardGrid } from '../components/ApplicationCardGrid';
import { ApplicationFormModal } from '../components/ApplicationFormModal';
import { ApplicationDetailModal } from '../components/ApplicationDetailModal';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { EmptyState } from '../components/EmptyState';
import { ToastContainer } from '../components/ToastContainer';

export function Dashboard() {
  const {
    applications,
    stats,
    filters,
    pagination,
    loading,
    submitting,
    error,
    toasts,
    setFilters,
    resetFilters,
    refreshAll,
    createApplication,
    updateApplication,
    updateApplicationStatus,
    deleteApplication,
    dismissToast,
  } = useApplications();

  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 300);

  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem('jobtrack-view') || 'table';
    } catch {
      return 'table';
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('jobtrack-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);
  const searchInputRef = useRef(null);

  // Sync open detail modal if application status/details change
  const activeViewingApp = viewingApp
    ? applications.find((a) => a._id === viewingApp._id) || viewingApp
    : null;

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target.tagName;
      const isTyping =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable;
      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isFormOpen || deletingApp || activeViewingApp) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setEditingApp(null);
        setIsFormOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFormOpen, deletingApp, activeViewingApp]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('jobtrack-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('jobtrack-view', viewMode);
    } catch {
      // Ignore storage errors
    }
  }, [viewMode]);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      setFilters({ search: debouncedSearch });
    }
  }, [debouncedSearch, filters.search, setFilters]);

  const hasFilters = Boolean(filters.search || filters.status || filters.sort !== 'newest');

  const handleReset = () => {
    setSearchInput('');
    resetFilters();
  };

  const handleOpenAdd = () => {
    setEditingApp(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (app) => {
    setEditingApp(app);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    if (editingApp) {
      await updateApplication(editingApp._id, payload);
    } else {
      await createApplication(payload);
    }
  };

  const handleConfirmDelete = async (app) => {
    await deleteApplication(app._id, app.company);
    setDeletingApp(null);
  };

  const handleExport = () => {
    if (applications.length) {
      exportApplicationsToCsv(applications);
    }
  };

  return (
    <div className="app-shell">
      <Header
        onAdd={handleOpenAdd}
        onExport={handleExport}
        canExport={applications.length > 0}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      <main className="container main-content">
        <StatsCards
          stats={stats}
          activeStatus={filters.status}
          onSelectStatus={(status) => setFilters({ status })}
        />

        <StatusDistributionBar stats={stats} />

        <AnalyticsSection stats={stats} />

        <section className="list-section" aria-label="Job applications list">
          <FilterBar
            searchInput={searchInput}
            searchInputRef={searchInputRef}
            onSearchChange={setSearchInput}
            status={filters.status}
            onStatusChange={(status) => setFilters({ status })}
            sort={filters.sort}
            onSortChange={(sort) => setFilters({ sort })}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            hasFilters={hasFilters}
            onReset={handleReset}
          />

          {error && (
            <div className="error-banner" role="alert">
              <div className="error-banner-left">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={refreshAll}>
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="loading-card" aria-busy="true">
              <div className="skeleton-row" />
              <div className="skeleton-row" />
              <div className="skeleton-row" />
              <div className="skeleton-row" />
            </div>
          ) : applications.length === 0 ? (
            <EmptyState hasFilters={hasFilters} onAdd={handleOpenAdd} onReset={handleReset} />
          ) : viewMode === 'table' ? (
            <ApplicationTable
              applications={applications}
              onView={setViewingApp}
              onStatusChange={updateApplicationStatus}
              onEdit={handleOpenEdit}
              onDelete={setDeletingApp}
            />
          ) : (
            <ApplicationCardGrid
              applications={applications}
              onView={setViewingApp}
              onStatusChange={updateApplicationStatus}
              onEdit={handleOpenEdit}
              onDelete={setDeletingApp}
            />
          )}

          {!loading && pagination.totalPages > 1 && (
            <div className="pagination">
              <span className="pagination-info">
                Showing page <strong>{pagination.page}</strong> of{' '}
                <strong>{pagination.totalPages}</strong> ({pagination.total} applications)
              </span>
              <div className="pagination-buttons">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setFilters({ page: pagination.page - 1 })}
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setFilters({ page: pagination.page + 1 })}
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <span>
            Shortcuts: <kbd>/</kbd> Search · <kbd>N</kbd> New application · <kbd>Esc</kbd> Close modal
          </span>
          <span>JobTrack-MERN</span>
        </div>
      </footer>

      <ApplicationDetailModal
        application={activeViewingApp}
        onClose={() => setViewingApp(null)}
        onStatusChange={updateApplicationStatus}
        onEdit={handleOpenEdit}
        onDelete={setDeletingApp}
      />

      <ApplicationFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingApp}
        submitting={submitting}
      />

      <ConfirmDeleteModal
        application={deletingApp}
        onClose={() => setDeletingApp(null)}
        onConfirm={handleConfirmDelete}
        submitting={submitting}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
