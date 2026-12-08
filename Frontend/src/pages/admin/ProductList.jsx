import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { brandsApi, categoriesApi, productsApi } from '../../api/catalog.js';
import { parseApiError } from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { PageHeader } from '../../components/admin/AdminLayout.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import StockBadge from '../../components/ui/StockBadge.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { EmptyState, ErrorState, LoadingBlock } from '../../components/ui/Feedback.jsx';
import { formatPrice, LOW_STOCK_THRESHOLD } from '../../utils/format.js';

const PER_PAGE = 10;

export default function ProductList() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const { data, loading, error, retry } = useApi(
    (signal) => Promise.all([productsApi.list({}, signal), brandsApi.list(signal), categoriesApi.list(signal)]),
    [],
  );

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState(params.get('q') || '');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (data) setProducts(data[0]);
  }, [data]);

  const brands = data?.[1] ?? [];
  const categories = data?.[2] ?? [];

  const brandFilter = params.get('brand') || '';
  const categoryFilter = params.get('category') || '';
  const stockFilter = params.get('stock') || '';
  const statusFilter = params.get('status') || '';
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);

  const setParam = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setParams(next, { replace: true });
  };

  // Debounce the search box into the URL.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('q') || '') !== search.trim()) setParam({ q: search.trim() });
    }, 250);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const term = (params.get('q') || '').toLowerCase();
    return products.filter((p) => {
      if (term && ![p.name, p.sku, p.brand?.name, p.category?.name, String(p.id)].some((v) => v?.toLowerCase().includes(term))) return false;
      if (brandFilter && String(p.brand_id) !== brandFilter) return false;
      if (categoryFilter && String(p.category_id) !== categoryFilter) return false;
      if (stockFilter === 'in' && p.stock <= LOW_STOCK_THRESHOLD) return false;
      if (stockFilter === 'low' && (p.stock <= 0 || p.stock > LOW_STOCK_THRESHOLD)) return false;
      if (stockFilter === 'out' && p.stock > 0) return false;
      if (statusFilter === 'active' && !p.is_active) return false;
      if (statusFilter === 'hidden' && p.is_active) return false;
      return true;
    });
  }, [products, params, brandFilter, categoryFilter, stockFilter, statusFilter]);

  const lastPage = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, lastPage);
  const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const hasFilters = Boolean(params.get('q') || brandFilter || categoryFilter || stockFilter || statusFilter);

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await productsApi.remove(toDelete.id);
      setProducts((list) => list.filter((p) => p.id !== toDelete.id));
      toast({ title: 'Product deleted', message: `“${toDelete.name}” was removed.` });
      setToDelete(null);
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.status === 404) {
        setProducts((list) => list.filter((p) => p.id !== toDelete.id));
        setToDelete(null);
      } else {
        setDeleteError(parsed.message);
      }
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingBlock label="Loading products…" />;
  if (error) return <ErrorState title="Couldn't load products" message={error.message} onRetry={retry} />;

  return (
    <>
      <PageHeader
        title="Products"
        description={`${products.length} products in your catalogue`}
        actions={
          <Link to="/admin/products/new" className="btn btn-primary">
            <Icon name="plus" className="h-4 w-4" />
            Add new product
          </Link>
        }
      />

      <div className="card">
        {/* Toolbar */}
        <div className="grid grid-cols-1 gap-3 border-b border-zinc-200 p-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_repeat(4,170px)]">
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, SKU or ID…" className="input pl-9" />
          </div>
          <select value={categoryFilter} onChange={(e) => setParam({ category: e.target.value })} className="input" aria-label="Filter by category">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.id} · {c.name}
              </option>
            ))}
          </select>
          <select value={brandFilter} onChange={(e) => setParam({ brand: e.target.value })} className="input" aria-label="Filter by brand">
            <option value="">All brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                #{b.id} · {b.name}
              </option>
            ))}
          </select>
          <select value={stockFilter} onChange={(e) => setParam({ stock: e.target.value })} className="input" aria-label="Filter by stock">
            <option value="">Any stock status</option>
            <option value="in">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
          <select value={statusFilter} onChange={(e) => setParam({ status: e.target.value })} className="input" aria-label="Filter by visibility">
            <option value="">Any visibility</option>
            <option value="active">Published</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>

        {products.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No products yet" action={<Link to="/admin/products/new" className="btn btn-primary">Add your first product</Link>}>
              Products you add will appear here.
            </EmptyState>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-medium text-zinc-800">No products match these filters.</p>
            <button
              type="button"
              className="btn btn-secondary mt-4"
              onClick={() => {
                setSearch('');
                setParams(new URLSearchParams(), { replace: true });
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
          {/* Phones: one card per product */}
          <ul className="divide-y divide-zinc-100 md:hidden">
            {pageItems.map((p) => (
              <li key={p.id} className="flex gap-3 p-4">
                <ProductImage src={p.image_url} alt={p.name} className="h-16 w-16 shrink-0 rounded border border-zinc-200" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/admin/products/${p.id}/edit`} className="line-clamp-2 font-medium text-zinc-900 hover:underline">
                      {p.name}
                    </Link>
                    <span className="shrink-0 font-semibold text-zinc-900">{formatPrice(p.price)}</span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">
                    ID {p.id} · <span className="font-mono">{p.sku}</span>
                  </p>
                  <p className="truncate text-xs text-zinc-500">
                    {p.brand?.name ?? '—'} · {p.category?.name ?? '—'}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StockBadge stock={p.stock} showCount />
                    {p.is_active ? (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">Published</span>
                    ) : (
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 ring-1 ring-inset ring-zinc-500/20">Hidden</span>
                    )}
                    <div className="ml-auto flex gap-1">
                      <a href={`/product/${p.id}`} target="_blank" rel="noreferrer" className="rounded p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" aria-label={`View ${p.name} in store`}>
                        <Icon name="eye" className="h-4 w-4" />
                      </a>
                      <Link to={`/admin/products/${p.id}/edit`} className="rounded p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" aria-label={`Edit ${p.name}`}>
                        <Icon name="edit" className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError('');
                          setToDelete(p);
                        }}
                        className="rounded p-2 text-zinc-500 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Icon name="trash" className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Tablet and up: table. Secondary columns collapse into the product cell on narrower screens. */}
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-3 py-3">Product</th>
                  <th className="hidden px-3 py-3 2xl:table-cell">SKU</th>
                  <th className="hidden px-3 py-3 xl:table-cell">Brand</th>
                  <th className="hidden px-3 py-3 xl:table-cell">Category</th>
                  <th className="px-3 py-3 text-right">Price</th>
                  <th className="px-3 py-3">Stock</th>
                  <th className="hidden px-3 py-3 xl:table-cell">Status</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {pageItems.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50/70">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <ProductImage src={p.image_url} alt={p.name} className="h-11 w-11 shrink-0 rounded border border-zinc-200" />
                        <div className="min-w-0">
                          <Link to={`/admin/products/${p.id}/edit`} className="block max-w-60 truncate font-medium text-zinc-900 hover:underline">
                            {p.name}
                          </Link>
                          <p className="text-xs text-zinc-500">
                            ID: {p.id}
                            <span className="2xl:hidden">
                              {' · '}
                              <span className="font-mono">{p.sku}</span>
                            </span>
                          </p>
                          <p className="text-xs text-zinc-500 xl:hidden">
                            {p.brand?.name ?? '—'} · {p.category?.name ?? '—'}
                            {!p.is_active && <span className="ml-2 rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-600">Hidden</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-3 font-mono text-xs text-zinc-600 2xl:table-cell">{p.sku}</td>
                    <td className="hidden whitespace-nowrap px-3 py-3 text-zinc-700 xl:table-cell">{p.brand?.name ?? '—'}</td>
                    <td className="hidden whitespace-nowrap px-3 py-3 text-zinc-700 xl:table-cell">{p.category?.name ?? '—'}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right font-medium text-zinc-900">{formatPrice(p.price)}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <StockBadge stock={p.stock} showCount />
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-3 xl:table-cell">
                      {p.is_active ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">Published</span>
                      ) : (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 ring-1 ring-inset ring-zinc-500/20">Hidden</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="flex justify-end gap-1">
                        <a href={`/product/${p.id}`} target="_blank" rel="noreferrer" className="rounded p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" title="View in store">
                          <Icon name="eye" className="h-4 w-4" />
                        </a>
                        <Link to={`/admin/products/${p.id}/edit`} className="rounded p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" title="Edit">
                          <Icon name="edit" className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError('');
                            setToDelete(p);
                          }}
                          className="rounded p-2 text-zinc-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                        >
                          <Icon name="trash" className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}

        {filtered.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-200 px-4 py-3 sm:flex-row">
            <p className="text-sm text-zinc-500">
              Showing {(currentPage - 1) * PER_PAGE + 1}–{Math.min(currentPage * PER_PAGE, filtered.length)} of {filtered.length}
              {hasFilters && ` (filtered from ${products.length})`}
            </p>
            <Pagination page={currentPage} lastPage={lastPage} onChange={(p) => setParam({ page: p > 1 ? String(p) : '' })} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete product"
        message={
          <>
            Are you sure you want to delete <strong className="text-zinc-900">{toDelete?.name}</strong>? Its image will also be removed. This cannot be undone.
          </>
        }
        busy={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
