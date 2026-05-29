const STATUS_MAP = {
  open:            'badge-green',
  hired:           'badge-blue',
  in_progress:     'badge-blue',
  submitted:       'badge-yellow',
  payment_pending: 'badge-yellow',
  escrow_funded:   'badge-yellow',
  paid:            'badge-green',
  completed:       'badge-green',
  declined:        'badge-red',
  cancelled:       'badge-red',
  accepted:        'badge-green',
  pending:         'badge-yellow',
  active:          'badge-blue',
  closed:          'badge-gray',
  admin:           'badge-red',
  freelancer:      'badge-blue',
  client:          'badge-green',
};

export default function Badge({ status, children, className = '' }) {
  const normalized = String(status || '').toLowerCase().replaceAll(' ', '_');
  const cls = STATUS_MAP[normalized] || 'badge-gray';
  const label = children || normalized.replaceAll('_', ' ');
  return <span className={`${cls} ${className}`}>{label}</span>;
}
