import {
  Briefcase,
  ExternalLink,
  Eye,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  APPLICATION_STATUSES,
  STATUS_BADGE_STYLES,
  STATUS_DOT_STYLES,
  formatDate,
} from '../constants/applicationOptions';

export default function ApplicationsTable({
  applications,
  loading,
  error,
  hasActiveFilters,
  onRetry,
  onClearFilters,
  onAddClick,
  onView,
  onEdit,
  onDelete,
  onQuickStatusChange,
  updatingId,
}) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="divide-y divide-slate-200">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 px-6 py-4">
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-28 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="hidden h-4 w-24 animate-pulse rounded bg-slate-100 md:block" />
              <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
              <div className="h-8 w-20 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-8 text-center">
        <p className="text-sm font-semibold text-rose-800">Failed to load applications</p>
        <p className="mt-1 text-sm text-rose-600">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <Briefcase className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          {hasActiveFilters ? 'No matching applications found' : 'No job applications yet'}
        </h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
          {hasActiveFilters
            ? 'Try adjusting your search keywords or status filter to see more results.'
            : 'Start tracking your job hunt by adding your first application.'}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear filters
            </button>
          ) : (
            <button
              type="button"
              onClick={onAddClick}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add First Application
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th
                scope="col"
                className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Company & Role
              </th>
              <th
                scope="col"
                className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 md:table-cell"
              >
                Location & Type
              </th>
              <th
                scope="col"
                className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 sm:table-cell"
              >
                Applied Date
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Status
              </th>
              <th
                scope="col"
                className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 xl:table-cell"
              >
                Notes
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {applications.map((app) => {
              const badgeStyle =
                STATUS_BADGE_STYLES[app.status] || STATUS_BADGE_STYLES.Applied;
              const dotStyle = STATUS_DOT_STYLES[app.status] || STATUS_DOT_STYLES.Applied;
              const isUpdating = updatingId === app._id;

              return (
                <tr key={app._id} className="transition hover:bg-slate-50/80">
                  <td className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-700">
                        {app.companyName?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onView(app)}
                            className="truncate text-left text-sm font-semibold text-slate-900 hover:text-indigo-600"
                          >
                            {app.companyName}
                          </button>
                          {app.jobUrl && (
                            <a
                              href={app.jobUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open job posting"
                              className="shrink-0 text-slate-400 hover:text-indigo-600"
                              aria-label={`Open ${app.companyName} job posting`}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                        <p className="truncate text-sm text-slate-600">{app.jobTitle}</p>
                        <p className="mt-0.5 text-xs text-slate-400 md:hidden">
                          {app.location || 'Unspecified'} · {app.jobType || 'Full-time'}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="hidden px-5 py-4 md:table-cell">
                    <div className="flex items-center gap-1.5 text-sm text-slate-700">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{app.location || 'Not specified'}</span>
                    </div>
                    <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {app.jobType || 'Full-time'}
                    </span>
                  </td>

                  <td className="hidden whitespace-nowrap px-5 py-4 text-sm text-slate-600 sm:table-cell">
                    {formatDate(app.appliedDate)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="inline-flex items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badgeStyle}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} />
                        <select
                          aria-label={`Change status for ${app.companyName}`}
                          value={app.status}
                          disabled={isUpdating}
                          onChange={(e) => onQuickStatusChange(app._id, e.target.value)}
                          className="cursor-pointer bg-transparent font-semibold focus:outline-none disabled:cursor-wait"
                        >
                          {APPLICATION_STATUSES.map((statusOption) => (
                            <option
                              key={statusOption}
                              value={statusOption}
                              className="bg-white text-slate-900"
                            >
                              {statusOption}
                            </option>
                          ))}
                        </select>
                      </span>
                    </div>
                  </td>

                  <td className="hidden max-w-xs px-5 py-4 xl:table-cell">
                    <p className="truncate text-sm text-slate-500" title={app.notes || ''}>
                      {app.notes || '—'}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onView(app)}
                        title="View details"
                        aria-label={`View ${app.companyName} application`}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(app)}
                        title="Edit application"
                        aria-label={`Edit ${app.companyName} application`}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(app)}
                        title="Delete application"
                        aria-label={`Delete ${app.companyName} application`}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
