import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);

const tones = {
  success: { ring: 'border-l-emerald-500', icon: 'text-emerald-600', path: 'M5 13l4 4L19 7' },
  error: { ring: 'border-l-rose-500', icon: 'text-rose-600', path: 'M12 8v5m0 3h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z' },
  info: { ring: 'border-l-zinc-900', icon: 'text-zinc-700', path: 'M12 16v-4m0-4h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const toast = useCallback(
    ({ title, message, tone = 'success', duration = 3500 }) => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-3), { id, title, message, tone }]);
      setTimeout(() => dismiss(id), duration);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
        {toasts.map((t) => {
          const tone = tones[t.tone] || tones.info;
          return (
            <div key={t.id} className={`pointer-events-auto flex items-start gap-3 rounded-md border border-l-4 border-zinc-200 bg-white p-4 shadow-lg ${tone.ring}`}>
              <svg viewBox="0 0 24 24" className={`mt-0.5 h-5 w-5 shrink-0 ${tone.icon}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={tone.path} />
              </svg>
              <div className="min-w-0 flex-1">
                {t.title && <p className="text-sm font-semibold text-zinc-900">{t.title}</p>}
                {t.message && <p className="mt-0.5 text-sm text-zinc-600">{t.message}</p>}
              </div>
              <button type="button" onClick={() => dismiss(t.id)} className="text-zinc-400 hover:text-zinc-700" aria-label="Dismiss">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx.toast;
}
