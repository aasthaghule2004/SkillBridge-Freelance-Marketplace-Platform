const COLORS = [
  'bg-brand-600', 'bg-violet-600', 'bg-blue-600', 'bg-orange-600',
  'bg-rose-600',  'bg-teal-600',   'bg-indigo-600', 'bg-amber-600',
];

function getColor(name = '') {
  const idx = name.charCodeAt(0) % COLORS.length;
  return COLORS[idx];
}

export default function Avatar({ name = '', src = '', size = 'md', className = '' }) {
  const initials = name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() || '??';
  const sizeClasses = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-lg', xl: 'w-20 h-20 text-2xl' };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`rounded-full object-cover ring-2 ring-surface-700 ${sizeClasses[size]} ${className}`}
      />
    );
  }

  return (
    <div
      className={`${getColor(name)} ${sizeClasses[size]} rounded-full flex items-center justify-center font-bold text-white ring-2 ring-surface-700 flex-shrink-0 ${className}`}
      aria-label={name}
    >
      {initials}
    </div>
  );
}
