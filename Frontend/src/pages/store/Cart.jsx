import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import Icon from '../../components/ui/Icon.jsx';
import QuantityInput from '../../components/store/QuantityInput.jsx';
import { FreeShippingProgress } from '../../components/store/CartDrawer.jsx';
import { EmptyState } from '../../components/ui/Feedback.jsx';
import { formatPrice } from '../../utils/format.js';
import { FREE_SHIPPING_THRESHOLD } from '../../utils/store.js';

export default function Cart() {
  const { items, subtotal, updateQty, removeItem, clear } = useCart();
  const toast = useToast();

  return (
    <div className="container-page py-8">
      <nav className="flex items-center gap-1.5 text-sm text-zinc-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-zinc-900">
          Home
        </Link>
        <Icon name="chevronRight" className="h-3.5 w-3.5" />
        <span className="text-zinc-900">Cart</span>
      </nav>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900">Shopping cart</h1>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon="bag" title="Your cart is currently empty" action={<Link to="/shop" className="btn btn-primary">Return to shop</Link>}>
            Looks like you haven't added anything yet.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <div className="hidden grid-cols-[minmax(0,1fr)_120px_140px_120px] gap-4 border-b border-zinc-200 pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 md:grid">
              <span>Product</span>
              <span>Price</span>
              <span>Quantity</span>
              <span className="text-right">Subtotal</span>
            </div>
            <ul className="divide-y divide-zinc-200 border-b border-zinc-200">
              {items.map((item) => (
                <li key={item.id} className="grid grid-cols-[80px_minmax(0,1fr)] gap-4 py-5 md:grid-cols-[minmax(0,1fr)_120px_140px_120px] md:items-center">
                  <div className="col-span-2 flex items-center gap-4 md:col-span-1">
                    <Link to={`/product/${item.id}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-zinc-100">
                      <ProductImage src={item.image_url} alt={item.name} className="h-full w-full" />
                    </Link>
                    <div className="min-w-0">
                      <Link to={`/product/${item.id}`} className="font-medium text-zinc-900 hover:underline">
                        {item.name}
                      </Link>
                      <p className="text-xs text-zinc-500">
                        {item.brand && `${item.brand} · `}SKU {item.sku}
                      </p>
                      <button type="button" onClick={() => removeItem(item.id)} className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-rose-600">
                        <Icon name="trash" className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                  <span className="hidden text-sm text-zinc-700 md:block">{formatPrice(item.price)}</span>
                  <div className="col-start-2 flex items-center justify-between md:col-start-auto md:block">
                    <QuantityInput size="sm" value={item.qty} max={item.stock || 1} onChange={(q) => updateQty(item.id, q)} />
                    <span className="text-sm font-semibold text-zinc-900 md:hidden">{formatPrice(item.price * item.qty)}</span>
                  </div>
                  <span className="hidden text-right text-sm font-semibold text-zinc-900 md:block">{formatPrice(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap justify-between gap-3">
              <Link to="/shop" className="btn btn-secondary">
                <Icon name="arrowLeft" className="h-4 w-4" />
                Continue shopping
              </Link>
              <button type="button" onClick={clear} className="btn btn-ghost">
                Clear cart
              </button>
            </div>
          </div>

          <aside className="rounded-lg border border-zinc-200 bg-zinc-50 p-6">
            <h2 className="text-lg font-semibold text-zinc-900">Cart totals</h2>
            <div className="mt-4">
              <FreeShippingProgress subtotal={subtotal} />
            </div>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-zinc-600">Subtotal</dt>
                <dd className="font-medium text-zinc-900">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-600">Shipping</dt>
                <dd className="text-zinc-900">{subtotal >= FREE_SHIPPING_THRESHOLD ? 'Free' : 'Calculated at checkout'}</dd>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-3 text-base">
                <dt className="font-semibold text-zinc-900">Total</dt>
                <dd className="font-semibold text-zinc-900">{formatPrice(subtotal)}</dd>
              </div>
            </dl>
            <button
              type="button"
              className="btn btn-primary mt-6 w-full py-3"
              onClick={() => toast({ tone: 'info', title: 'Checkout unavailable', message: 'Online checkout is not enabled in this demo store.' })}
            >
              <Icon name="lock" className="h-4 w-4" />
              Proceed to checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
