import ProductImage from '../ui/ProductImage.jsx';
import Icon from '../ui/Icon.jsx';
import StoreLink from './StoreLink.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatPrice, LOW_STOCK_THRESHOLD } from '../../utils/format.js';

/** Shop grid card. The whole card links to the product; "Add to cart" sits above the link.
 *  `preview` (admin editor): the link and cart buttons are inert. */
export default function ProductCard({ product, preview = false }) {
  const { addItem: addToCart } = useCart();
  const addItem = (...args) => !preview && addToCart(...args);
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= LOW_STOCK_THRESHOLD;
  const url = `/product/${product.id}`;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-md bg-zinc-100">
        <ProductImage src={product.image_url} alt={product.name} className="h-full w-full transition duration-500 group-hover:scale-[1.04]" />

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {outOfStock && <span className="rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">Sold out</span>}
          {lowStock && <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-700 shadow-sm">Only {product.stock} left</span>}
        </div>

        {!outOfStock && (
          <button
            type="button"
            onClick={() => addItem(product, 1)}
            className="absolute inset-x-3 bottom-3 z-10 hidden translate-y-2 items-center justify-center gap-2 rounded-full bg-brand-600 py-2.5 text-sm font-semibold text-white opacity-0 shadow-md transition hover:bg-brand-700 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 md:flex"
          >
            <Icon name="bag" className="h-4 w-4" />
            Add to cart
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">{product.brand?.name}</p>
        <h3 className="mt-1 line-clamp-2 break-words text-sm font-medium text-zinc-900">
          <StoreLink preview={preview} to={url} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
            {product.name}
          </StoreLink>
        </h3>
        <p className="mt-1.5 text-[15px] font-semibold text-zinc-900">{formatPrice(product.price)}</p>

        <button
          type="button"
          disabled={outOfStock}
          onClick={() => addItem(product, 1)}
          className="btn btn-secondary relative z-10 mt-3 w-full md:hidden"
        >
          {outOfStock ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square rounded-md bg-zinc-100" />
      <div className="mt-3 h-3 w-16 rounded bg-zinc-100" />
      <div className="mt-2 h-4 w-3/4 rounded bg-zinc-100" />
      <div className="mt-2 h-4 w-14 rounded bg-zinc-100" />
    </div>
  );
}
