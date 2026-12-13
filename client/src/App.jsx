import { useCallback, useEffect, useState } from 'react';
import { Menu, Plus, RefreshCw } from 'lucide-react';
import {
  createApplication,
  deleteApplication,
  getApplications,
  getApplicationStats,
  updateApplication,
} from './api/applicationsApi';
import ApplicationDetailModal from './components/ApplicationDetailModal';
import ApplicationModal from './components/ApplicationModal';
import ApplicationsTable from './components/ApplicationsTable';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import FilterBar from './components/FilterBar';
import Sidebar from './components/Sidebar';
import StatsCards from './components/StatsCards';

const DEFAULT_STATS = {
  total: 0,
  applied: 0,
  interview: 0,
  selected: 0,
  rejected: 0,
};

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [loadingApps, setLoadingApps] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [actionBanner, setActionBanner] = useState(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Debounce search input to reduce API calls while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Auto-dismiss notification banners
  useEffect(() => {
    if (!actionBanner) return undefined;
    const timer = setTimeout(() => setActionBanner(null), 4000);
    return () => clearTimeout(timer);
  }, [actionBanner]);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await getApplicationStats();
      setStats(res.data || DEFAULT_STATS);
    } catch {
      // Errors are surfaced on the main table fetch if server is unreachable
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchApplications = useCallback(async () => {
    setLoadingApps(true);
    setFetchError('');
    try {
      const res = await getApplications({
        search: debouncedSearch,
        status: statusFilter,
      });
      setApplications(res.data || []);
    } catch (err) {
      setFetchError(err.message);
    } finally {
      setLoadingApps(false);
    }
  }, [debouncedSearch, statusFilter]);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchApplications(), fetchStats()]);
  }, [fetchApplications, fetchStats]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleOpenAddModal = () => {
    setEditingApp(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (app) => {
    setEditingApp(app);
    setFormModalOpen(true);
  };

  const handleSaveApplication = async (payload) => {
    setSubmitting(true);
    try {
      if (editingApp?._id) {
        await updateApplication(editingApp._id, payload);
        setActionBanner({ type: 'success', message: 'Application updated successfully.' });
      } else {
        await createApplication(payload);
        setActionBanner({ type: 'success', message: 'Application added successfully.' });
      }
      setFormModalOpen(false);
      setEditingApp(null);
      await refreshAll();
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await updateApplication(id, { status: newStatus });
      setActionBanner({ type: 'success', message: `Status updated to ${newStatus}.` });
      await refreshAll();
    } catch (err) {
      setActionBanner({ type: 'error', message: err.message });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingApp?._id) return;
    setDeleting(true);
    try {
      await deleteApplication(deletingApp._id);
      setActionBanner({ type: 'success', message: 'Application deleted successfully.' });
      setDeletingApp(null);
      await refreshAll();
    } catch (err) {
      setActionBanner({ type: 'error', message: err.message });
    } finally {
      setDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setStatusFilter('All');
  };

  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== 'All';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeStatus={statusFilter}
        onSelectStatus={setStatusFilter}
        stats={stats}
        onAddClick={handleOpenAddModal}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Job Applications Dashboard
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Track roles, companies, and interview progress in one place
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={refreshAll}
              disabled={loadingApps}
              title="Refresh data"
              aria-label="Refresh applications"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loadingApps ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add Application</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {actionBanner && (
            <div
              role="status"
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
                actionBanner.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              <span>{actionBanner.message}</span>
              <button
                type="button"
                onClick={() => setActionBanner(null)}
                className="ml-4 text-xs font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          <StatsCards
            stats={stats}
            activeStatus={statusFilter}
            onSelectStatus={setStatusFilter}
            loading={loadingStats}
          />

          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            totalVisible={applications.length}
            onClearFilters={handleClearFilters}
          />

          <ApplicationsTable
            applications={applications}
            loading={loadingApps}
            error={fetchError}
            hasActiveFilters={hasActiveFilters}
            onRetry={refreshAll}
            onClearFilters={handleClearFilters}
            onAddClick={handleOpenAddModal}
            onView={setViewingApp}
            onEdit={handleOpenEditModal}
            onDelete={setDeletingApp}
            onQuickStatusChange={handleQuickStatusChange}
            updatingId={updatingId}
          />
        </main>
      </div>

      {/* Modals */}
      <ApplicationModal
        isOpen={formModalOpen}
        initialData={editingApp}
        onClose={() => {
          setFormModalOpen(false);
          setEditingApp(null);
        }}
        onSubmit={handleSaveApplication}
        submitting={submitting}
      />

      <ApplicationDetailModal
        application={viewingApp}
        onClose={() => setViewingApp(null)}
        onEdit={handleOpenEditModal}
      />

      <ConfirmDeleteModal
        application={deletingApp}
        onClose={() => setDeletingApp(null)}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />
    </div>
  );
}
