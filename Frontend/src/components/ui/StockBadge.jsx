import { stockStatus } from '../../utils/format.js';

const tones = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  red: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

export default function StockBadge({ stock, showCount = false, className = '' }) {
  const { label, tone } = stockStatus(stock);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
      {showCount && stock > 0 && <span className="opacity-75">· {stock}</span>}
    </span>
  );
}
