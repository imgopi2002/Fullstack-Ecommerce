import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import ProductImage from '../ui/ProductImage.jsx';
import Icon from '../ui/Icon.jsx';
import QuantityInput from './QuantityInput.jsx';
import { formatPrice } from '../../utils/format.js';
import { FREE_SHIPPING_THRESHOLD } from '../../utils/store.js';

export function FreeShippingProgress({ subtotal }) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  return (
    <div>
      <p className="text-sm text-zinc-700">
        {remaining > 0 ? (
          <>
            Add <span className="font-semibold">{formatPrice(remaining)}</span> more for free shipping.
          </>
        ) : (
          <span className="font-medium text-emerald-700">Your order qualifies for free shipping.</span>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200">
        <div className={`h-full rounded-full transition-all ${remaining > 0 ? 'bg-brand-500' : 'bg-emerald-600'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function CartDrawer() {
  const { items, count, subtotal, drawerOpen, closeDrawer, updateQty, removeItem } = useCart();
  const toast = useToast();

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeDrawer();
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <div className={`fixed inset-0 z-50 ${drawerOpen ? '' : 'pointer-events-none'}`} aria-hidden={!drawerOpen}>
      <div className={`absolute inset-0 bg-zinc-950/40 transition-opacity duration-300 ${drawerOpen ? 'opacity-100' : 'opacity-0'}`} onClick={closeDrawer} />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white transition-[transform,visibility] duration-300 ${drawerOpen ? 'visible translate-x-0 shadow-2xl' : 'invisible translate-x-full'}`}
        role="dialog"
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <h2 className="text-base font-semibold text-zinc-900">Your cart ({count})</h2>
          <button type="button" onClick={closeDrawer} className="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" aria-label="Close cart">
            <Icon name="close" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <Icon name="bag" className="h-10 w-10 text-zinc-300" />
            <p className="mt-3 font-medium text-zinc-900">Your cart is empty</p>
            <p className="mt-1 text-sm text-zinc-500">Browse the shop and add something you like.</p>
            <Link to="/shop" onClick={closeDrawer} className="btn btn-primary mt-6">
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-zinc-200 px-5 py-4">
              <FreeShippingProgress subtotal={subtotal} />
            </div>
            <ul className="flex-1 divide-y divide-zinc-100 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <Link to={`/product/${item.id}`} onClick={closeDrawer} className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-zinc-100">
                    <ProductImage src={item.image_url} alt={item.name} className="h-full w-full" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <Link to={`/product/${item.id}`} onClick={closeDrawer} className="line-clamp-2 text-sm font-medium text-zinc-900 hover:underline">
                          {item.name}
                        </Link>
                        {item.brand && <p className="text-xs text-zinc-500">{item.brand}</p>}
                      </div>
                      <p className="shrink-0 text-sm font-semibold text-zinc-900">{formatPrice(item.price * item.qty)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <QuantityInput size="sm" value={item.qty} max={item.stock || 1} onChange={(q) => updateQty(item.id, q)} />
                      <button type="button" onClick={() => removeItem(item.id)} className="text-xs font-medium text-zinc-500 underline-offset-2 hover:text-rose-600 hover:underline">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-zinc-200 px-5 py-5">
              <div className="flex items-center justify-between text-base">
                <span className="font-medium text-zinc-700">Subtotal</span>
                <span className="font-semibold text-zinc-900">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-zinc-500">Shipping and taxes calculated at checkout.</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link to="/cart" onClick={closeDrawer} className="btn btn-secondary py-3">
                  View cart
                </Link>
                <button
                  type="button"
                  className="btn btn-primary py-3"
                  onClick={() => toast({ tone: 'info', title: 'Checkout unavailable', message: 'Online checkout is not enabled in this demo store.' })}
                >
                  Checkout
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
