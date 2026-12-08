import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ProductDetailView from '../store/ProductDetailView.jsx';
import ProductCard from '../store/ProductCard.jsx';
import Icon from '../ui/Icon.jsx';
import { STORE_NAME } from '../../utils/store.js';

const DEVICES = [
  { key: 'desktop', label: 'Desktop', icon: 'monitor', width: '100%' },
  { key: 'tablet', label: 'Tablet', icon: 'tablet', width: '820px' },
  { key: 'mobile', label: 'Mobile', icon: 'phone', width: '390px' },
];

const VIEWS = [
  { key: 'page', label: 'Product page' },
  { key: 'card', label: 'Shop listing' },
];

/** Copies the app's stylesheets into the iframe so the store renders exactly as it does live. */
function syncStyles(target) {
  target.head.querySelectorAll('[data-preview-style]').forEach((n) => n.remove());
  document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
    const copy = node.cloneNode(true);
    copy.setAttribute('data-preview-style', '');
    target.head.appendChild(copy);
  });
}

/**
 * Renders children inside an iframe (via a React portal, so app context still works).
 * An iframe gives the store its own viewport, so Tailwind's breakpoints react to the
 * chosen device width instead of the admin's window.
 */
function PreviewFrame({ width, title, onEscape, children }) {
  const iframeRef = useRef(null);
  const [mountNode, setMountNode] = useState(null);
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  const handleLoad = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    syncStyles(doc);
    doc.addEventListener('keydown', (e) => e.key === 'Escape' && onEscapeRef.current?.());
    setMountNode(doc.getElementById('preview-root'));
  }, []);

  // Keep styles in step with the app (Vite injects/updates <style> tags in development).
  useEffect(() => {
    if (!mountNode) return undefined;
    const observer = new MutationObserver(() => syncStyles(mountNode.ownerDocument));
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [mountNode]);

  return (
    <iframe
      ref={iframeRef}
      title={title}
      onLoad={handleLoad}
      srcDoc={'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="preview-root"></div></body></html>'}
      className="block h-full w-full bg-white"
      style={{ width }}
    >
      {mountNode && createPortal(children, mountNode)}
    </iframe>
  );
}

/** A pared-down store header, so the preview reads like the real page. */
function PreviewStoreHeader() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <span className="flex items-center gap-2 text-lg font-semibold tracking-tight text-zinc-900">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-brand-500 text-white">
            <Icon name="bag" className="h-4 w-4" />
          </span>
          {STORE_NAME}
        </span>
        <span className="flex items-center gap-4 text-zinc-700">
          <Icon name="search" className="h-5 w-5" />
          <Icon name="cart" className="h-5 w-5" />
        </span>
      </div>
    </header>
  );
}

function ShopListingPreview({ product, neighbours }) {
  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">{product.category?.name ?? 'Shop'}</h1>
      <p className="mt-1 text-sm text-zinc-500">How this product appears in the shop grid and on the homepage.</p>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
        <div className="relative rounded-lg outline-2 outline-offset-4 outline-blue-500 outline-dashed">
          <ProductCard product={product} preview />
        </div>
        {neighbours.map((p) => (
          <div key={p.id} className="opacity-60">
            <ProductCard product={p} preview />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Full-screen storefront preview for the product editor.
 * `product` is built from the unsaved form values, so changes show up immediately.
 */
export default function StorefrontPreview({ open, onClose, product, otherProducts = [], unsaved }) {
  const [device, setDevice] = useState('desktop');
  const [view, setView] = useState('page');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const active = otherProducts.filter((p) => p.is_active);
  const sameCategory = active.filter((p) => product.category && p.category_id === product.category.id);
  const related = sameCategory.slice(0, 4);
  const neighbours = (sameCategory.length >= 2 ? sameCategory : active).slice(0, 5);
  const width = DEVICES.find((d) => d.key === device).width;
  const path = product.id ? `/product/${product.id}` : '/product/new';

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-zinc-100" role="dialog" aria-modal="true" aria-label="Storefront preview">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-zinc-200 bg-white px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Icon name="eye" className="h-5 w-5 shrink-0 text-zinc-500" />
          <h2 className="truncate font-semibold text-zinc-900">Storefront preview</h2>
        </div>

        <div className="flex rounded-md bg-zinc-100 p-0.5" role="tablist" aria-label="Preview page">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type="button"
              role="tab"
              aria-selected={view === v.key}
              onClick={() => setView(v.key)}
              className={`rounded px-3 py-1.5 text-sm font-medium transition ${view === v.key ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="hidden rounded-md bg-zinc-100 p-0.5 sm:flex" aria-label="Device width">
          {DEVICES.map((d) => (
            <button
              key={d.key}
              type="button"
              aria-pressed={device === d.key}
              onClick={() => setDevice(d.key)}
              title={d.label}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1.5 text-sm font-medium transition ${device === d.key ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              <Icon name={d.icon} className="h-4 w-4" />
              <span className="hidden lg:inline">{d.label}</span>
            </button>
          ))}
        </div>

        <button type="button" onClick={onClose} className="btn btn-secondary ml-auto">
          <Icon name="close" className="h-4 w-4" />
          <span className="hidden sm:inline">Close preview</span>
        </button>
      </div>

      {(unsaved || !product.is_active) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
          {unsaved && <span>Preview of unsaved changes. Customers won't see them until you {product.id ? 'update' : 'publish'}.</span>}
          {!product.is_active && <span className="font-medium">Visibility is off: this product is hidden from the store.</span>}
        </div>
      )}

      {/* Device frame */}
      <div className="flex min-h-0 flex-1 justify-center overflow-hidden p-0 sm:p-4">
        <div className="flex min-h-0 max-w-full flex-col overflow-hidden bg-white shadow-sm ring-1 ring-zinc-200 sm:rounded-lg" style={{ width }}>
          <div className="flex items-center gap-2 border-b border-zinc-200 bg-zinc-50 px-3 py-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            </span>
            <span className="min-w-0 flex-1 truncate rounded bg-white px-2.5 py-1 font-mono text-xs text-zinc-500 ring-1 ring-zinc-200">
              {view === 'page' ? path : `/shop${product.category ? `?category=${product.category.id}` : ''}`}
            </span>
          </div>
          <div className="min-h-0 flex-1">
            <PreviewFrame key={device} width="100%" title="Store page preview" onEscape={onClose}>
              <PreviewStoreHeader />
              {view === 'page' ? <ProductDetailView product={product} related={related} preview /> : <ShopListingPreview product={product} neighbours={neighbours} />}
            </PreviewFrame>
          </div>
        </div>
      </div>
    </div>
  );
}
