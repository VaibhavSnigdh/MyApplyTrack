import { Briefcase, CheckCircle2, Clock, Send, XCircle } from 'lucide-react';

const STAT_CARDS = [
  {
    key: 'total',
    label: 'Total Applications',
    statusFilter: 'All',
    icon: Briefcase,
    iconBg: 'bg-indigo-50 text-indigo-600',
    activeRing: 'ring-2 ring-indigo-500 border-indigo-200',
  },
  {
    key: 'applied',
    label: 'Applied',
    statusFilter: 'Applied',
    icon: Send,
    iconBg: 'bg-blue-50 text-blue-600',
    activeRing: 'ring-2 ring-blue-500 border-blue-200',
  },
  {
    key: 'interview',
    label: 'Interview',
    statusFilter: 'Interview',
    icon: Clock,
    iconBg: 'bg-amber-50 text-amber-600',
    activeRing: 'ring-2 ring-amber-500 border-amber-200',
  },
  {
    key: 'selected',
    label: 'Selected',
    statusFilter: 'Selected',
    icon: CheckCircle2,
    iconBg: 'bg-emerald-50 text-emerald-600',
    activeRing: 'ring-2 ring-emerald-500 border-emerald-200',
  },
  {
    key: 'rejected',
    label: 'Rejected',
    statusFilter: 'Rejected',
    icon: XCircle,
    iconBg: 'bg-rose-50 text-rose-600',
    activeRing: 'ring-2 ring-rose-500 border-rose-200',
  },
];

export default function StatsCards({ stats, activeStatus, onSelectStatus, loading }) {
  return (
    <section aria-label="Application statistics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {STAT_CARDS.map(({ key, label, statusFilter, icon: Icon, iconBg, activeRing }) => {
          const isActive = activeStatus === statusFilter;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectStatus(statusFilter)}
              className={`group flex flex-col justify-between rounded-xl border bg-white p-4 text-left shadow-sm transition hover:shadow-md focus:outline-none ${
                isActive ? activeRing : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </span>
                <span className={`rounded-lg p-2 ${iconBg}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                {loading ? (
                  <div className="h-8 w-14 animate-pulse rounded bg-slate-200" />
                ) : (
                  <span className="text-2xl font-bold tracking-tight text-slate-900">
                    {stats[key] ?? 0}
                  </span>
                )}
                <span className="text-xs font-medium text-slate-400 group-hover:text-slate-600">
                  {isActive ? 'Active' : 'Filter'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
