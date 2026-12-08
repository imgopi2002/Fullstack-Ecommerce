import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { brandsApi, categoriesApi, productsApi } from '../../api/catalog.js';
import { useApi } from '../../hooks/useApi.js';
import ProductCard, { ProductCardSkeleton } from '../../components/store/ProductCard.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { EmptyState, ErrorState } from '../../components/ui/Feedback.jsx';

const PER_PAGE = 12;

const SORT_OPTIONS = [
  ['latest', 'Sort by latest'],
  ['price_asc', 'Sort by price: low to high'],
  ['price_desc', 'Sort by price: high to low'],
  ['name_asc', 'Sort by name: A to Z'],
  ['name_desc', 'Sort by name: Z to A'],
];

function FilterSection({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-zinc-200 py-5">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-sm font-semibold text-zinc-900">
        {title}
        <Icon name={open ? 'minus' : 'plus'} className="h-4 w-4 text-zinc-500" />
      </button>
      {open && <div className="mt-4">{children}</div>}
    </div>
  );
}

function Filters({ params, update, categories, brands }) {
  const categoryId = params.get('category') || '';
  const brandIds = (params.get('brand') || '').split(',').filter(Boolean);
  const [min, setMin] = useState(params.get('min_price') || '');
  const [max, setMax] = useState(params.get('max_price') || '');

  useEffect(() => {
    setMin(params.get('min_price') || '');
    setMax(params.get('max_price') || '');
  }, [params]);

  const toggleBrand = (id) => {
    const next = brandIds.includes(id) ? brandIds.filter((b) => b !== id) : [...brandIds, id];
    update({ brand: next.join(',') });
  };

  return (
    <div>
      <FilterSection title="Categories">
        <ul className="space-y-1 text-sm">
          <li>
            <button type="button" onClick={() => update({ category: '' })} className={`flex w-full justify-between rounded px-2 py-1.5 text-left hover:bg-zinc-50 ${!categoryId ? 'font-semibold text-zinc-900' : 'text-zinc-600'}`}>
              All categories
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => update({ category: String(c.id) })}
                className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left hover:bg-zinc-50 ${categoryId === String(c.id) ? 'font-semibold text-zinc-900' : 'text-zinc-600'}`}
              >
                {c.name}
                <span className="text-xs text-zinc-400">({c.active_products_count ?? 0})</span>
              </button>
            </li>
          ))}
        </ul>
      </FilterSection>

      <FilterSection title="Brands">
        <ul className="space-y-2.5 text-sm">
          {brands.map((b) => (
            <li key={b.id}>
              <label className="flex cursor-pointer items-center gap-2.5 text-zinc-700">
                <input type="checkbox" checked={brandIds.includes(String(b.id))} onChange={() => toggleBrand(String(b.id))} className="h-4 w-4 rounded border-zinc-300 accent-brand-600" />
                <span className="flex-1">{b.name}</span>
                <span className="text-xs text-zinc-400">({b.active_products_count ?? 0})</span>
              </label>
            </li>
          ))}
        </ul>
      </FilterSection>

      <FilterSection title="Price">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update({ min_price: min, max_price: max });
          }}
        >
          <div className="flex items-center gap-2">
            <input type="number" min="0" step="1" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} className="input" aria-label="Minimum price" />
            <span className="text-zinc-400">–</span>
            <input type="number" min="0" step="1" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} className="input" aria-label="Maximum price" />
          </div>
          <button type="submit" className="btn btn-secondary mt-3 w-full">
            Apply price
          </button>
        </form>
      </FilterSection>

      <FilterSection title="Availability">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-700">
          <input type="checkbox" checked={params.get('in_stock') === '1'} onChange={(e) => update({ in_stock: e.target.checked ? '1' : '' })} className="h-4 w-4 rounded border-zinc-300 accent-brand-600" />
          In stock only
        </label>
      </FilterSection>
    </div>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const categories = useApi((signal) => categoriesApi.list(signal), []);
  const brands = useApi((signal) => brandsApi.list(signal), []);

  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const sort = params.get('sort') || 'latest';
  const queryKey = params.toString();

  const products = useApi(
    (signal) =>
      productsApi.list(
        {
          active: 1,
          per_page: PER_PAGE,
          page,
          sort,
          search: params.get('search') || undefined,
          category_id: params.get('category') || undefined,
          brand_id: params.get('brand') || undefined,
          min_price: params.get('min_price') || undefined,
          max_price: params.get('max_price') || undefined,
          in_stock: params.get('in_stock') || undefined,
        },
        signal,
      ),
    [queryKey],
  );

  /** Merge changes into the URL; any filter change resets to page 1. */
  const update = (changes, keepPage = false) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!keepPage) next.delete('page');
    setParams(next);
    setFiltersOpen(false);
  };

  const goToPage = (p) => {
    update({ page: p > 1 ? String(p) : '' }, true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categoryList = categories.data ?? [];
  const brandList = brands.data ?? [];
  const currentCategory = categoryList.find((c) => String(c.id) === params.get('category'));
  const search = params.get('search');

  // Active filter chips
  const chips = useMemo(() => {
    const list = [];
    if (search) list.push({ label: `“${search}”`, clear: { search: '' } });
    if (currentCategory) list.push({ label: currentCategory.name, clear: { category: '' } });
    (params.get('brand') || '')
      .split(',')
      .filter(Boolean)
      .forEach((id) => {
        const b = brandList.find((x) => String(x.id) === id);
        if (b) {
          const rest = (params.get('brand') || '').split(',').filter((x) => x && x !== id);
          list.push({ label: b.name, clear: { brand: rest.join(',') } });
        }
      });
    if (params.get('min_price') || params.get('max_price')) {
      list.push({ label: `Price ${params.get('min_price') || 0} – ${params.get('max_price') || '∞'}`, clear: { min_price: '', max_price: '' } });
    }
    if (params.get('in_stock') === '1') list.push({ label: 'In stock', clear: { in_stock: '' } });
    return list;
  }, [params, search, currentCategory, brandList]);

  const result = products.data;
  const items = result?.data ?? [];
  const title = search ? `Search results for “${search}”` : currentCategory ? currentCategory.name : 'Shop';

  return (
    <div className="container-page py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-zinc-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-zinc-900">
          Home
        </Link>
        <Icon name="chevronRight" className="h-3.5 w-3.5" />
        {currentCategory ? (
          <>
            <Link to="/shop" className="hover:text-zinc-900">
              Shop
            </Link>
            <Icon name="chevronRight" className="h-3.5 w-3.5" />
            <span className="text-zinc-900">{currentCategory.name}</span>
          </>
        ) : (
          <span className="text-zinc-900">Shop</span>
        )}
      </nav>

      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900">{title}</h1>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* Sidebar (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-36 -mt-5">
            <Filters params={params} update={update} categories={categoryList} brands={brandList} />
          </div>
        </aside>

        <div>
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
            <p className="text-sm text-zinc-600">
              {result && result.total > 0 ? `Showing ${result.from}–${result.to} of ${result.total} results` : products.loading ? 'Loading products…' : 'No results'}
            </p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setFiltersOpen(true)} className="btn btn-secondary lg:hidden">
                <Icon name="filter" className="h-4 w-4" />
                Filters
              </button>
              <select value={sort} onChange={(e) => update({ sort: e.target.value === 'latest' ? '' : e.target.value })} className="input w-auto pr-8" aria-label="Sort products">
                {SORT_OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button key={c.label} type="button" onClick={() => update(c.clear)} className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-200">
                  {c.label}
                  <Icon name="close" className="h-3 w-3" />
                </button>
              ))}
              <button type="button" onClick={() => setParams(new URLSearchParams())} className="text-xs font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline">
                Clear all
              </button>
            </div>
          )}

          <div className="mt-8">
            {products.error ? (
              <ErrorState title="Couldn't load products" message={products.error.message} onRetry={products.retry} />
            ) : products.loading && !result ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
                {Array.from({ length: 6 }, (_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : items.length === 0 ? (
              <EmptyState icon="search" title="No products found" action={<button type="button" className="btn btn-primary" onClick={() => setParams(new URLSearchParams())}>Clear filters</button>}>
                Try adjusting your search or filters.
              </EmptyState>
            ) : (
              <div className={`grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6 ${products.loading ? 'opacity-60 transition-opacity' : ''}`}>
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>

          {result && <Pagination className="mt-12" page={result.current_page} lastPage={result.last_page} onChange={goToPage} />}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-zinc-950/40" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-80 max-w-[90%] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <h2 className="font-semibold text-zinc-900">Filters</h2>
              <button type="button" onClick={() => setFiltersOpen(false)} className="rounded p-1 text-zinc-500 hover:bg-zinc-100" aria-label="Close filters">
                <Icon name="close" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5">
              <Filters params={params} update={update} categories={categoryList} brands={brandList} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
