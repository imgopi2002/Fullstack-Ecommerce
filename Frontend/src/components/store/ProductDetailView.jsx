import { useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import ProductImage from '../ui/ProductImage.jsx';
import Modal from '../ui/Modal.jsx';
import Icon from '../ui/Icon.jsx';
import QuantityInput from './QuantityInput.jsx';
import ProductCard from './ProductCard.jsx';
import StoreLink from './StoreLink.jsx';
import { formatPrice, LOW_STOCK_THRESHOLD } from '../../utils/format.js';
import { FREE_SHIPPING_THRESHOLD } from '../../utils/store.js';

/** Product image with hover zoom (follows the cursor) and click-to-enlarge. */
function ZoomImage({ src, alt }) {
  const [origin, setOrigin] = useState('50% 50%');
  const [zoom, setZoom] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  if (!src) return <ProductImage src={null} alt={alt} className="aspect-square w-full rounded-lg" />;

  return (
    <>
      <button
        type="button"
        className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-lg bg-zinc-100"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
        onClick={() => setLightbox(true)}
        aria-label="View full-size image"
      >
        <img src={src} alt={alt} className="h-full w-full object-cover transition-transform duration-200" style={{ transformOrigin: origin, transform: zoom ? 'scale(1.8)' : 'scale(1)' }} />
        <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-md bg-white/90 px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm">
          <Icon name="search" className="h-3.5 w-3.5" />
          Click to enlarge
        </span>
      </button>
      <Modal open={lightbox} onClose={() => setLightbox(false)} title={alt} size="max-w-4xl">
        <img src={src} alt={alt} className="mx-auto max-h-[75vh] w-auto rounded" />
        <div className="mt-3 text-center">
          <a href={src} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-zinc-600 hover:text-zinc-900">
            Open original <Icon name="external" className="h-4 w-4" />
          </a>
        </div>
      </Modal>
    </>
  );
}

/**
 * The storefront product page body. Used by the live product page and by the
 * admin editor's preview (`preview` = links and cart actions are inert).
 */
export default function ProductDetailView({ product, related = [], preview = false }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');

  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= LOW_STOCK_THRESHOLD;
  const [summary] = (product.description || '').split(/\n\s*\n/);
  const addToCart = () => !preview && addItem(product, qty);

  return (
    <div className="container-page py-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-zinc-500" aria-label="Breadcrumb">
        <StoreLink preview={preview} to="/" className="hover:text-zinc-900">
          Home
        </StoreLink>
        <Icon name="chevronRight" className="h-3.5 w-3.5" />
        <StoreLink preview={preview} to="/shop" className="hover:text-zinc-900">
          Shop
        </StoreLink>
        {product.category && (
          <>
            <Icon name="chevronRight" className="h-3.5 w-3.5" />
            <StoreLink preview={preview} to={`/shop?category=${product.category.id}`} className="hover:text-zinc-900">
              {product.category.name}
            </StoreLink>
          </>
        )}
        <Icon name="chevronRight" className="h-3.5 w-3.5" />
        <span className="truncate text-zinc-900">{product.name}</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-16">
        <ZoomImage src={product.image_url} alt={product.name} />

        <div className="md:pt-2">
          {product.brand && (
            <StoreLink preview={preview} to={`/shop?brand=${product.brand.id}`} className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500 hover:text-zinc-900">
              {product.brand.name}
            </StoreLink>
          )}
          <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight text-zinc-900 lg:text-4xl">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold text-zinc-900">{formatPrice(product.price)}</p>

          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className={`h-2 w-2 rounded-full ${!inStock ? 'bg-rose-500' : lowStock ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            <span className={`font-medium ${!inStock ? 'text-rose-700' : lowStock ? 'text-amber-700' : 'text-emerald-700'}`}>
              {!inStock ? 'Out of stock' : lowStock ? `Low stock — only ${product.stock} left` : `In stock (${product.stock} available)`}
            </span>
          </div>

          {summary && <p className="mt-6 leading-relaxed text-zinc-600">{summary}</p>}

          {!product.is_active && <p className="mt-4 rounded-md bg-zinc-100 px-3 py-2 text-sm text-zinc-600">This product is currently not listed in the store.</p>}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {inStock && <QuantityInput value={qty} max={product.stock} onChange={setQty} />}
            <button type="button" disabled={!inStock} onClick={addToCart} className="btn btn-primary h-11 flex-1 px-8 sm:flex-none">
              <Icon name="bag" className="h-4 w-4" />
              {inStock ? 'Add to cart' : 'Sold out'}
            </button>
          </div>

          <ul className="mt-8 space-y-3 border-y border-zinc-200 py-6 text-sm text-zinc-600">
            <li className="flex items-center gap-3">
              <Icon name="truck" className="h-5 w-5 text-zinc-400" />
              Free shipping on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}
            </li>
            <li className="flex items-center gap-3">
              <Icon name="refresh" className="h-5 w-5 text-zinc-400" />
              Free 30-day returns
            </li>
          </ul>

          <dl className="mt-6 space-y-2 text-sm">
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-zinc-500">SKU:</dt>
              <dd className="break-all font-mono text-zinc-900">{product.sku || '—'}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-zinc-500">Category:</dt>
              <dd>
                {product.category ? (
                  <StoreLink preview={preview} to={`/shop?category=${product.category.id}`} className="text-zinc-900 hover:underline">
                    {product.category.name}
                  </StoreLink>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-zinc-500">Brand:</dt>
              <dd>
                {product.brand ? (
                  <StoreLink preview={preview} to={`/shop?brand=${product.brand.id}`} className="text-zinc-900 hover:underline">
                    {product.brand.name}
                  </StoreLink>
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Tabs */}
      <section className="mt-16">
        <div className="flex gap-8 border-b border-zinc-200" role="tablist">
          {[
            ['description', 'Description'],
            ['info', 'Additional information'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`-mb-px border-b-2 pb-3 text-sm font-semibold transition ${tab === key ? 'border-brand-500 text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="max-w-3xl py-8">
          {tab === 'description' ? (
            product.description ? (
              <p className="whitespace-pre-line break-words leading-relaxed text-zinc-600">{product.description}</p>
            ) : (
              <p className="text-zinc-500">No description available.</p>
            )
          ) : (
            <table className="w-full text-sm">
              <tbody className="divide-y divide-zinc-200 border-y border-zinc-200">
                {[
                  ['Brand', product.brand?.name ?? '—'],
                  ['Category', product.category?.name ?? '—'],
                  ['SKU', product.sku || '—'],
                  ['Availability', inStock ? `In stock (${product.stock})` : 'Out of stock'],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <th className="w-36 bg-zinc-50 px-4 py-3 text-left font-medium text-zinc-700 sm:w-48">{k}</th>
                    <td className="break-all px-4 py-3 text-zinc-600">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-8 text-2xl font-semibold tracking-tight text-zinc-900">Related products</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} preview={preview} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
