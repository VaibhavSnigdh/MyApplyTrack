import {
  Briefcase,
  Calendar,
  ExternalLink,
  MapPin,
  Pencil,
  X,
} from 'lucide-react';
import {
  STATUS_BADGE_STYLES,
  STATUS_DOT_STYLES,
  formatDate,
} from '../constants/applicationOptions';

export default function ApplicationDetailModal({ application, onClose, onEdit }) {
  if (!application) return null;

  const badgeStyle =
    STATUS_BADGE_STYLES[application.status] || STATUS_BADGE_STYLES.Applied;
  const dotStyle = STATUS_DOT_STYLES[application.status] || STATUS_DOT_STYLES.Applied;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="detail-modal-title" className="text-lg font-bold text-slate-900">
              {application.companyName}
            </h2>
            <p className="text-sm font-medium text-slate-600">{application.jobTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close details modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badgeStyle}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} />
              {application.status}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              <Briefcase className="h-3.5 w-3.5 text-slate-500" />
              {application.jobType || 'Full-time'}
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                Location
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-800">
                {application.location || 'Not specified'}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Applied Date
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-800">
                {formatDate(application.appliedDate)}
              </dd>
            </div>
          </dl>

          {application.jobUrl && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Job Posting Link
              </p>
              <a
                href={application.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 break-all text-sm font-medium text-indigo-600 hover:underline"
              >
                {application.jobUrl}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Notes
            </p>
            <div className="mt-1.5 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
              {application.notes || 'No notes added yet.'}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(application);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Pencil className="h-4 w-4" />
            Edit Application
          </button>
        </div>
      </div>
    </div>
  );
}
