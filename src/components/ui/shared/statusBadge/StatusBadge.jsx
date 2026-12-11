const STATUS_VARIANTS = {
  Open: 'success',
  Completed: 'primary',
  Expired: 'warning',
  Cancelled: 'danger',
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
};

const StatusBadge = ({ status }) => {
  const variant = STATUS_VARIANTS[status] ?? 'secondary';

  return (
    <span className={`badge bg-${variant}-subtle text-${variant}-emphasis border border-${variant}-subtle`}>
      {status}
    </span>
  );
};

export default StatusBadge;
