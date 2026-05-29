import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, max = 5, size = 16, showNum = true }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={i < Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-surface-600'}
        />
      ))}
      {showNum && <span className="text-sm font-medium text-surface-300 ml-1">{Number(rating).toFixed(1)}</span>}
    </div>
  );
}
