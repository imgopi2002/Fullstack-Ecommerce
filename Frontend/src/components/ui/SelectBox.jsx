import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { Spinner } from './Feedback.jsx';

/**
 * Searchable dropdown that shows each option's database ID.
 *
 * props:
 *  - options: [{ id, name, products_count? }]
 *  - value: selected id (string | number | '')
 *  - onChange(id: string)
 *  - onCreate?(name): Promise<{id}>  → enables "Create “…”" inline
 *  - entity: 'brand' | 'category' (labels)
 */
export default function SelectBox({ id, options, value, onChange, onCreate, entity = 'item', placeholder, invalid = false, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const rootRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);
  const listId = useId();

  const selected = options.find((o) => String(o.id) === String(value));

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;
    return options.filter((o) => o.name.toLowerCase().includes(term) || String(o.id) === term.replace('#', ''));
  }, [options, query]);

  const trimmed = query.trim();
  const canCreate = Boolean(onCreate) && trimmed.length > 0 && !options.some((o) => o.name.toLowerCase() === trimmed.toLowerCase());
  const itemCount = filtered.length + (canCreate ? 1 : 0);

  // Close when clicking outside.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setCreateError('');
      const idx = options.findIndex((o) => String(o.id) === String(value));
      setActive(idx >= 0 ? idx : 0);
      setTimeout(() => searchRef.current?.focus(), 0);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => setActive(0), [query]);

  // Keep the highlighted row in view.
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const choose = (option) => {
    onChange(String(option.id));
    setOpen(false);
  };

  const create = async () => {
    if (!canCreate || creating) return;
    setCreating(true);
    setCreateError('');
    try {
      const item = await onCreate(trimmed);
      onChange(String(item.id));
      setOpen(false);
    } catch (err) {
      setCreateError(err?.message || `Could not create ${entity}.`);
    } finally {
      setCreating(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(itemCount - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active < filtered.length) choose(filtered[active]);
      else if (canCreate) create();
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        className={`input flex items-center justify-between gap-2 text-left ${invalid ? 'input-error' : ''} ${open ? 'border-brand-400 ring-2 ring-brand-500/15' : ''}`}
      >
        {selected ? (
          <span className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-600">ID {selected.id}</span>
            <span className="truncate text-zinc-900">{selected.name}</span>
          </span>
        ) : (
          <span className="text-zinc-400">{placeholder || `Select ${entity}…`}</span>
        )}
        <Icon name="chevronDown" className={`h-4 w-4 shrink-0 text-zinc-500 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
          <div className="border-b border-zinc-100 p-2">
            <div className="relative">
              <Icon name="search" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={onCreate ? `Search or add ${entity}…` : `Search ${entity}…`}
                className="w-full rounded border border-zinc-200 py-1.5 pl-8 pr-2 text-sm outline-none focus:border-zinc-400"
              />
            </div>
          </div>

          <ul ref={listRef} id={listId} role="listbox" className="max-h-60 overflow-y-auto py-1">
            {filtered.map((o, i) => {
              const isSelected = String(o.id) === String(value);
              return (
                <li
                  key={o.id}
                  data-index={i}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(o)}
                  className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm ${i === active ? 'bg-zinc-100' : ''}`}
                >
                  <span className="w-12 shrink-0 font-mono text-xs text-zinc-500">#{o.id}</span>
                  <span className={`min-w-0 flex-1 truncate ${isSelected ? 'font-semibold text-zinc-900' : 'text-zinc-700'}`}>{o.name}</span>
                  {o.products_count != null && <span className="shrink-0 text-xs text-zinc-400">{o.products_count} products</span>}
                  {isSelected && <Icon name="check" className="h-4 w-4 shrink-0 text-zinc-900" />}
                </li>
              );
            })}

            {filtered.length === 0 && !canCreate && <li className="px-3 py-6 text-center text-sm text-zinc-500">No {entity} found.</li>}

            {canCreate && (
              <li
                data-index={filtered.length}
                role="option"
                aria-selected={false}
                onMouseEnter={() => setActive(filtered.length)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={create}
                className={`flex cursor-pointer items-center gap-2 border-t border-zinc-100 px-3 py-2.5 text-sm font-medium text-blue-700 ${active === filtered.length ? 'bg-blue-50' : ''}`}
              >
                {creating ? <Spinner className="h-4 w-4" /> : <Icon name="plus" className="h-4 w-4" />}
                Add new {entity} “{trimmed}”
              </li>
            )}
          </ul>

          {createError && <p className="border-t border-rose-100 bg-rose-50 px-3 py-2 text-xs text-rose-700">{createError}</p>}
        </div>
      )}
    </div>
  );
}
