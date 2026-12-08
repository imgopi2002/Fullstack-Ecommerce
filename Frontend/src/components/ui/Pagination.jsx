import Icon from './Icon.jsx';

function pageList(page, last) {
  const pages = new Set([1, last, page, page - 1, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
}

export default function Pagination({ page, lastPage, onChange, className = '' }) {
  if (!lastPage || lastPage <= 1) return null;

  const base = 'inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm font-medium transition';

  return (
    <nav className={`flex items-center justify-center gap-1.5 ${className}`} aria-label="Pagination">
      <button type="button" className={`${base} border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-40`} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <Icon name="chevronLeft" className="h-4 w-4" />
      </button>
      {pageList(page, lastPage).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-zinc-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`${base} ${p === page ? 'border-brand-600 bg-brand-600 text-white' : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'}`}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className={`${base} border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-40`} disabled={page >= lastPage} onClick={() => onChange(page + 1)} aria-label="Next page">
        <Icon name="chevronRight" className="h-4 w-4" />
      </button>
    </nav>
  );
}
