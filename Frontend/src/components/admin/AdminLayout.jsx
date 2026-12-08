import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Icon from '../ui/Icon.jsx';
import { STORE_NAME } from '../../utils/store.js';

const NAV = [
  { section: null, items: [{ to: '/admin', label: 'Dashboard', icon: 'grid', end: true }] },
  {
    section: 'Catalog',
    items: [
      { to: '/admin/products', label: 'All products', icon: 'box', end: true },
      { to: '/admin/products/new', label: 'Add new product', icon: 'plus', end: true },
      { to: '/admin/brands', label: 'Brands', icon: 'tag' },
      { to: '/admin/categories', label: 'Categories', icon: 'folder' },
    ],
  },
];

function Sidebar({ onNavigate }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-brand-500 text-white shadow-sm shadow-black/20' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      <Link to="/admin" onClick={onNavigate} className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <span className="grid h-8 w-8 place-items-center rounded-md bg-brand-500 text-white">
          <Icon name="bag" className="h-[18px] w-[18px]" strokeWidth={2} />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-white">{STORE_NAME}</p>
          <p className="text-[11px] text-zinc-500">Store admin</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Admin">
        {NAV.map((group) => (
          <div key={group.section || 'main'}>
            {group.section && <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{group.section}</p>}
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end} onClick={onNavigate} className={linkClass}>
                    <Icon name={item.icon} className="h-[18px] w-[18px]" />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-zinc-400 hover:bg-white/5 hover:text-white">
          <Icon name="store" className="h-[18px] w-[18px]" />
          View store
          <Icon name="external" className="ml-auto h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const initials = (user?.name || user?.email || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-2.5 rounded-md py-1.5 pl-1.5 pr-2 hover:bg-zinc-100" aria-haspopup="menu" aria-expanded={open}>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-xs font-semibold text-white">{initials}</span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-medium text-zinc-900">{user?.name}</span>
          <span className="block text-xs text-zinc-500">{user?.email}</span>
        </span>
        <Icon name="chevronDown" className="h-4 w-4 text-zinc-400" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-md border border-zinc-200 bg-white py-1 shadow-lg">
          <div className="border-b border-zinc-100 px-4 py-2.5 sm:hidden">
            <p className="text-sm font-medium text-zinc-900">{user?.name}</p>
            <p className="text-xs text-zinc-500">{user?.email}</p>
          </div>
          <a href="/" target="_blank" rel="noreferrer" role="menuitem" className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
            <Icon name="store" className="h-4 w-4" /> View store
          </a>
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              await logout();
              navigate('/admin/login', { replace: true });
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
          >
            <Icon name="logout" className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMobileOpen(false), [location.pathname]);

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-zinc-950/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 shadow-xl">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-zinc-200 bg-white px-4 sm:px-6">
          <button type="button" onClick={() => setMobileOpen(true)} className="-ml-1 rounded p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden" aria-label="Open navigation">
            <Icon name="menu" />
          </button>
          <Link to="/admin" className="flex min-w-0 items-center gap-2 lg:hidden">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-brand-500 text-white">
              <Icon name="bag" className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="truncate text-sm font-semibold text-zinc-900">{STORE_NAME}</span>
          </Link>
          <div className="ml-auto">
            <UserMenu />
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/** Consistent page title row used by every admin page. */
export function PageHeader({ title, description, actions, back }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && (
          <Link to={back.to} className="mb-2 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
            <Icon name="arrowLeft" className="h-4 w-4" />
            {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
