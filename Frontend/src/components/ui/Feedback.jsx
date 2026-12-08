import Icon from './Icon.jsx';

export function Spinner({ className = 'h-5 w-5' }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function LoadingBlock({ label = 'Loading…', className = 'py-24' }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-zinc-500 ${className}`} role="status">
      <Spinner />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="mx-auto max-w-lg rounded-lg border border-rose-200 bg-rose-50 p-6 text-center" role="alert">
      <Icon name="alert" className="mx-auto h-6 w-6 text-rose-500" />
      <p className="mt-2 font-semibold text-rose-900">{title}</p>
      {message && <p className="mt-1 text-sm text-rose-700">{message}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-secondary mt-4">
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = 'box', title, children, action }) {
  return (
    <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
      <Icon name={icon} className="mx-auto h-8 w-8 text-zinc-400" />
      <p className="mt-3 font-medium text-zinc-800">{title}</p>
      {children && <div className="mt-1 text-sm text-zinc-500">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Alert({ tone = 'error', children }) {
  const tones = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    error: 'border-rose-200 bg-rose-50 text-rose-800',
    info: 'border-zinc-200 bg-zinc-50 text-zinc-700',
  };
  return (
    <div className={`flex items-start gap-2 rounded-md border px-3.5 py-2.5 text-sm ${tones[tone]}`} role="alert">
      <Icon name={tone === 'success' ? 'check' : 'alert'} className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
