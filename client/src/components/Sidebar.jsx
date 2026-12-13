import {
  Briefcase,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  Send,
  X,
  XCircle,
} from 'lucide-react';

const NAV_STATUS_ITEMS = [
  { status: 'Applied', label: 'Applied', icon: Send, countKey: 'applied' },
  { status: 'Interview', label: 'Interview', icon: Clock, countKey: 'interview' },
  { status: 'Selected', label: 'Selected', icon: CheckCircle2, countKey: 'selected' },
  { status: 'Rejected', label: 'Rejected', icon: XCircle, countKey: 'rejected' },
];

export default function Sidebar({
  activeStatus,
  onSelectStatus,
  stats,
  onAddClick,
  isOpen,
  onClose,
}) {
  const handleStatusSelect = (status) => {
    onSelectStatus(status);
    onClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                ApplyTrack
              </span>
              <p className="text-[11px] font-medium text-slate-500">Job Search CRM</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Primary Action */}
        <div className="p-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onAddClick();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Add Application
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4" aria-label="Sidebar">
          <div>
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Overview
            </p>
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => handleStatusSelect('All')}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                  activeStatus === 'All'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4" />
                  All Applications
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    activeStatus === 'All'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {stats.total}
                </span>
              </button>
            </div>
          </div>

          <div>
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Filter by Status
            </p>
            <div className="mt-2 space-y-1">
              {NAV_STATUS_ITEMS.map(({ status, label, icon: Icon, countKey }) => {
                const isActive = activeStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleStatusSelect(status)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {label}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        isActive
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {stats[countKey] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Footer info */}
        <div className="border-t border-slate-200 p-4">
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-700">Pipeline Tip</p>
            <p className="mt-1 leading-relaxed text-slate-500">
              Keep statuses and notes updated after each recruiter call to stay organized.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
