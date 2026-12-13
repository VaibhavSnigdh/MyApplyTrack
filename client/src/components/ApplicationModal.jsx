import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  toDateInputValue,
} from '../constants/applicationOptions';

const getInitialFormState = (application) => ({
  companyName: application?.companyName || '',
  jobTitle: application?.jobTitle || '',
  location: application?.location || '',
  jobType: application?.jobType || 'Full-time',
  jobUrl: application?.jobUrl || '',
  appliedDate: toDateInputValue(application?.appliedDate),
  status: application?.status || 'Applied',
  notes: application?.notes || '',
});

export default function ApplicationModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
  submitting,
}) {
  const [formData, setFormData] = useState(() => getInitialFormState(initialData));
  const [formError, setFormError] = useState('');

  const isEditMode = Boolean(initialData?._id);

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialFormState(initialData));
      setFormError('');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.companyName.trim()) {
      setFormError('Company name is required.');
      return;
    }
    if (!formData.jobTitle.trim()) {
      setFormError('Job title is required.');
      return;
    }

    const trimmedUrl = formData.jobUrl.trim();
    if (trimmedUrl) {
      try {
        const parsed = new URL(trimmedUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          setFormError('Job URL must start with http:// or https://');
          return;
        }
      } catch {
        setFormError('Please enter a valid Job URL (e.g. https://company.com/careers/role).');
        return;
      }
    }

    try {
      await onSubmit({
        companyName: formData.companyName.trim(),
        jobTitle: formData.jobTitle.trim(),
        location: formData.location.trim(),
        jobType: formData.jobType,
        jobUrl: trimmedUrl,
        appliedDate: formData.appliedDate,
        status: formData.status,
        notes: formData.notes.trim(),
      });
    } catch (err) {
      setFormError(err.message || 'Failed to save application.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="application-modal-title" className="text-lg font-bold text-slate-900">
              {isEditMode ? 'Edit Job Application' : 'Add New Job Application'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditMode
                ? 'Update the details or status of this application.'
                : 'Log a new role you have applied to.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto px-6 py-5">
          {formError && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="companyName"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="companyName"
                name="companyName"
                type="text"
                required
                maxLength={120}
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g. Stripe"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="jobTitle"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Job Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="jobTitle"
                name="jobTitle"
                type="text"
                required
                maxLength={120}
                value={formData.jobTitle}
                onChange={handleChange}
                placeholder="e.g. Full-Stack Engineer"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="location"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Location
              </label>
              <input
                id="location"
                name="location"
                type="text"
                maxLength={120}
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Bengaluru, India / Remote"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="jobType"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Job Type
              </label>
              <select
                id="jobType"
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="appliedDate"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Applied Date
              </label>
              <input
                id="appliedDate"
                name="appliedDate"
                type="date"
                value={formData.appliedDate}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="status"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Status <span className="text-rose-500">*</span>
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="jobUrl"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Job URL
              </label>
              <input
                id="jobUrl"
                name="jobUrl"
                type="url"
                maxLength={500}
                value={formData.jobUrl}
                onChange={handleChange}
                placeholder="https://company.com/careers/job-id"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="notes"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                maxLength={2000}
                value={formData.notes}
                onChange={handleChange}
                placeholder="Recruiter contact, interview rounds, salary expectations, referral details..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditMode ? 'Save Changes' : 'Create Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
