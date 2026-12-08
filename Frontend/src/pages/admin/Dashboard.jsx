import { Link } from 'react-router-dom';
import { brandsApi, categoriesApi, productsApi } from '../../api/catalog.js';
import { useApi } from '../../hooks/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { PageHeader } from '../../components/admin/AdminLayout.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import StockBadge from '../../components/ui/StockBadge.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { ErrorState, LoadingBlock } from '../../components/ui/Feedback.jsx';
import { formatPrice, LOW_STOCK_THRESHOLD } from '../../utils/format.js';

function StatCard({ icon, label, value, hint, to }) {
  const body = (
    <div className="card flex items-start gap-4 p-5 transition hover:border-zinc-300">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-zinc-100 text-zinc-700">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-zinc-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-zinc-500">{hint}</p>}
      </div>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, retry } = useApi(
    (signal) => Promise.all([productsApi.list({}, signal), brandsApi.list(signal), categoriesApi.list(signal)]),
    [],
  );

  if (loading) return <LoadingBlock label="Loading dashboard…" />;
  if (error) return <ErrorState title="Couldn't load the dashboard" message={error.message} onRetry={retry} />;

  const [products, brands, categories] = data;
  const active = products.filter((p) => p.is_active).length;
  const outOfStock = products.filter((p) => p.stock <= 0);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD);
  const inventoryValue = products.reduce((sum, p) => sum + Number(p.price) * Number(p.stock), 0);
  const attention = [...outOfStock, ...lowStock].slice(0, 6);
  const recent = products.slice(0, 5);

  return (
    <>
      <PageHeader
        title={`Welcome back${user?.name ? `, ${user.name}` : ''}`}
        description="Here's an overview of your store catalogue."
        actions={
          <Link to="/admin/products/new" className="btn btn-primary">
            <Icon name="plus" className="h-4 w-4" />
            Add product
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="box" label="Total products" value={products.length} hint={`${active} published · ${products.length - active} hidden`} to="/admin/products" />
        <StatCard icon="tag" label="Brands" value={brands.length} to="/admin/brands" />
        <StatCard icon="folder" label="Categories" value={categories.length} to="/admin/categories" />
        <StatCard icon="dollar" label="Inventory value" value={formatPrice(inventoryValue)} hint="Price × units in stock" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="card">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-zinc-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-zinc-900">Stock alerts</h2>
            <span className="text-xs text-zinc-500">
              {outOfStock.length} out of stock · {lowStock.length} low
            </span>
          </div>
          {attention.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-zinc-500">All products are well stocked.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {attention.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <ProductImage src={p.image_url} alt={p.name} className="h-10 w-10 shrink-0 rounded border border-zinc-200" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-900">{p.name}</p>
                    <p className="truncate font-mono text-xs text-zinc-500">{p.sku}</p>
                    <div className="mt-1 sm:hidden">
                      <StockBadge stock={p.stock} showCount />
                    </div>
                  </div>
                  <div className="hidden shrink-0 sm:block">
                    <StockBadge stock={p.stock} showCount />
                  </div>
                  <Link to={`/admin/products/${p.id}/edit`} className="btn btn-ghost px-2.5 py-1.5 text-xs">
                    Update
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-zinc-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-zinc-900">Recently added</h2>
            <Link to="/admin/products" className="text-xs font-medium text-zinc-600 hover:text-zinc-900">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-zinc-500">No products yet.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {recent.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <ProductImage src={p.image_url} alt={p.name} className="h-10 w-10 shrink-0 rounded border border-zinc-200" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/products/${p.id}/edit`} className="block truncate text-sm font-medium text-zinc-900 hover:underline">
                      {p.name}
                    </Link>
                    <p className="text-xs text-zinc-500">
                      {p.brand?.name} · {p.category?.name}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-zinc-900">{formatPrice(p.price)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
