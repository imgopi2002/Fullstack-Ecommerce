import Icon from '../ui/Icon.jsx';

export default function QuantityInput({ value, min = 1, max = 99, onChange, size = 'md' }) {
  const h = size === 'sm' ? 'h-8' : 'h-11';
  const w = size === 'sm' ? 'w-8' : 'w-10';
  const clamp = (n) => Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));

  return (
    <div className={`inline-flex ${h} items-stretch overflow-hidden rounded-md border border-zinc-300 bg-white`}>
      <button type="button" className={`${w} grid place-items-center text-zinc-600 hover:bg-zinc-50 disabled:opacity-40`} onClick={() => onChange(clamp(value - 1))} disabled={value <= min} aria-label="Decrease quantity">
        <Icon name="minus" className="h-4 w-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(clamp(parseInt(e.target.value, 10)))}
        className="w-12 border-x border-zinc-200 text-center text-sm font-medium outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        aria-label="Quantity"
      />
      <button type="button" className={`${w} grid place-items-center text-zinc-600 hover:bg-zinc-50 disabled:opacity-40`} onClick={() => onChange(clamp(value + 1))} disabled={value >= max} aria-label="Increase quantity">
        <Icon name="plus" className="h-4 w-4" />
      </button>
    </div>
  );
}
