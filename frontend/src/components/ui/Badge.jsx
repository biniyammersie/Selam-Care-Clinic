const VARIANT_CLASSES = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

const STATUS_MAP = {
  Active: 'success',
  Completed: 'success',
  Paid: 'success',
  Available: 'success',
  Dispensed: 'success',
  Valid: 'success',
  Finalized: 'success',
  Approved: 'success',
  Received: 'success',
  Scheduled: 'info',
  'In Progress': 'info',
  'In Consultation': 'info',
  Called: 'info',
  Submitted: 'info',
  Ordered: 'info',
  Pending: 'warning',
  Waiting: 'warning',
  Partial: 'warning',
  'Low Stock': 'warning',
  'Expiring Soon': 'warning',
  Draft: 'warning',
  Urgent: 'warning',
  'Off Duty': 'neutral',
  Inactive: 'neutral',
  Archived: 'neutral',
  Normal: 'neutral',
  Routine: 'neutral',
  Cancelled: 'danger',
  Overdue: 'danger',
  'On Leave': 'danger',
  Expired: 'danger',
  Emergency: 'danger',
  Rejected: 'danger',
};

export default function Badge({ status, variant, children, className = '' }) {
  const resolvedVariant = variant || STATUS_MAP[status] || 'neutral';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${VARIANT_CLASSES[resolvedVariant]} ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          resolvedVariant === 'success'
            ? 'bg-emerald-600'
            : resolvedVariant === 'info'
            ? 'bg-sky-600'
            : resolvedVariant === 'warning'
            ? 'bg-amber-600'
            : resolvedVariant === 'danger'
            ? 'bg-red-600'
            : 'bg-slate-500'
        }`}
      />
      {children || status}
    </span>
  );
}
