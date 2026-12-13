export const APPLICATION_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

export const JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Remote',
  'Hybrid',
];

export const STATUS_BADGE_STYLES = {
  Applied: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
  Interview: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  Selected: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  Rejected: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
};

export const STATUS_DOT_STYLES = {
  Applied: 'bg-blue-500',
  Interview: 'bg-amber-500',
  Selected: 'bg-emerald-500',
  Rejected: 'bg-rose-500',
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const toDateInputValue = (dateValue) => {
  if (!dateValue) {
    return new Date().toISOString().split('T')[0];
  }
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  return date.toISOString().split('T')[0];
};
