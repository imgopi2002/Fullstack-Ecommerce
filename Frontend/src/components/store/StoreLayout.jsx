import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { categoriesApi } from '../../api/catalog.js';
import { useApi } from '../../hooks/useApi.js';
import { useCart } from '../../context/CartContext.jsx';
import Icon from '../ui/Icon.jsx';
import CartDrawer from './CartDrawer.jsx';
import { STORE_NAME, FREE_SHIPPING_THRESHOLD } from '../../utils/store.js';
import { formatPrice } from '../../utils/format.js';

function Logo({ className = '' }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`} aria-label={`${STORE_NAME} home`}>
      <span className="grid h-8 w-8 place-items-center rounded-md bg-brand-500 text-white">
        <Icon name="bag" className="h-[18px] w-[18px]" strokeWidth={2} />
      </span>
      <span className="text-lg font-bold tracking-tight text-zinc-900">{STORE_NAME}</span>
    </Link>
  );
}

function SearchForm({ className = '', onDone }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('search') || '');

  useEffect(() => setQ(params.get('search') || ''), [params]);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/shop?search=${encodeURIComponent(term)}` : '/shop');
    onDone?.();
  };

  return (
    <form onSubmit={submit} className={`relative ${className}`} role="search">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search products, brands…"
        className="h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pl-5 pr-12 text-sm outline-none transition placeholder:text-zinc-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-500/15"
        aria-label="Search products"
      />
      <button type="submit" className="absolute right-1 top-1 grid h-9 w-10 place-items-center rounded text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900" aria-label="Search">
        <Icon name="search" className="h-[18px] w-[18px]" />
      </button>
    </form>
  );
}

export default function StoreLayout() {
  const { count, openDrawer } = useCart();
  const { data: categories } = useApi((signal) => categoriesApi.list(signal), []);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const navCategories = (categories ?? []).filter((c) => (c.active_products_count ?? c.products_count) > 0);
  const linkClass = ({ isActive }) =>
    `whitespace-nowrap py-3 text-sm font-medium transition border-b-2 ${isActive ? 'border-brand-500 text-zinc-900' : 'border-transparent text-zinc-600 hover:text-zinc-900'}`;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Announcement bar */}
      <div className="bg-brand-600 text-center text-xs font-medium text-white">
        <p className="container-page py-2">Free standard shipping on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}</p>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="container-page flex h-16 items-center gap-4 lg:h-20 lg:gap-8">
          <button type="button" className="-ml-2 rounded p-2 text-zinc-700 hover:bg-zinc-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <Logo />
          <SearchForm className="hidden max-w-xl flex-1 lg:block" />
          <div className="ml-auto flex items-center gap-1">
            <Link to="/admin" className="hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 sm:flex">
              <Icon name="user" className="h-5 w-5" />
              Account
            </Link>
            <button type="button" onClick={openDrawer} className="relative flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100" aria-label={`Cart, ${count} items`}>
              <Icon name="bag" className="h-5 w-5" />
              <span className="hidden sm:inline">Cart</span>
              {count > 0 && (
                <span className="absolute -right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-blue-600 px-1 text-[11px] font-semibold text-white sm:static">{count}</span>
              )}
            </button>
          </div>
        </div>

        {/* Category navigation */}
        <nav className="hidden border-t border-zinc-100 lg:block" aria-label="Main">
          <div className="container-page flex items-center gap-8 overflow-x-auto">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" end className={linkClass}>
              Shop all
            </NavLink>
            {navCategories.map((c) => (
              <Link
                key={c.id}
                to={`/shop?category=${c.id}`}
                className={`whitespace-nowrap border-b-2 py-3 text-sm font-medium transition ${
                  location.pathname === '/shop' && new URLSearchParams(location.search).get('category') === String(c.id)
                    ? 'border-brand-500 text-zinc-900'
                    : 'border-transparent text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-zinc-950/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-80 max-w-[85%] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-4">
              <Logo />
              <button type="button" onClick={() => setMobileOpen(false)} className="rounded p-1 text-zinc-500 hover:bg-zinc-100" aria-label="Close menu">
                <Icon name="close" />
              </button>
            </div>
            <div className="p-4">
              <SearchForm onDone={() => setMobileOpen(false)} />
            </div>
            <nav className="flex-1 overflow-y-auto px-2">
              {[{ to: '/', label: 'Home' }, { to: '/shop', label: 'Shop all' }, ...navCategories.map((c) => ({ to: `/shop?category=${c.id}`, label: c.name }))].map((l) => (
                <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="flex items-center justify-between rounded-md px-3 py-3 text-sm font-medium text-zinc-800 hover:bg-zinc-50">
                  {l.label}
                  <Icon name="chevronRight" className="h-4 w-4 text-zinc-400" />
                </Link>
              ))}
            </nav>
            <div className="border-t border-zinc-200 p-4">
              <Link to="/admin" className="btn btn-secondary w-full">
                <Icon name="user" className="h-4 w-4" />
                Admin account
              </Link>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-zinc-200 bg-zinc-50">
        <div className="container-page grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-600">
              Thoughtfully made everyday essentials — audio, wearables, outdoor gear, home goods and accessories.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
              <li>
                <Link to="/shop" className="hover:text-zinc-900">
                  All products
                </Link>
              </li>
              <li>
                <Link to="/shop?sort=latest" className="hover:text-zinc-900">
                  New arrivals
                </Link>
              </li>
              <li>
                <Link to="/shop?in_stock=1" className="hover:text-zinc-900">
                  In stock now
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-zinc-900">
                  Your cart
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">Categories</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
              {navCategories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link to={`/shop?category=${c.id}`} className="hover:text-zinc-900">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">Customer care</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
              <li className="flex items-center gap-2">
                <Icon name="mail" className="h-4 w-4 text-zinc-400" />
                <Link to="mailto:support@example.com" className="hover:text-zinc-900">
                  support@example.com
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <Icon name="truck" className="h-4 w-4 text-zinc-400" />
                Ships within 1–2 business days
              </li>
              <li className="flex items-center gap-2">
                <Icon name="refresh" className="h-4 w-4 text-zinc-400" />
                30-day returns
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-zinc-200">
          <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-zinc-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {STORE_NAME}. All rights reserved.
            </p>
            {/* <Link to="/admin" className="hover:text-zinc-800">
              Store admin
            </Link> */}
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
