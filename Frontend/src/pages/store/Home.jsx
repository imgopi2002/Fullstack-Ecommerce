import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { brandsApi, categoriesApi, productsApi } from '../../api/catalog.js';
import { useApi } from '../../hooks/useApi.js';
import ProductCard, { ProductCardSkeleton } from '../../components/store/ProductCard.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import Slider from '../../components/store/Slider.jsx';
import HeroCarousel from '../../components/store/HeroCarousel.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { formatPrice } from '../../utils/format.js';
import { FREE_SHIPPING_THRESHOLD } from '../../utils/store.js';

function SectionHeading({ title, subtitle, link }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
      </div>
      {link && (
        <Link to={link.to} className="hidden shrink-0 items-center gap-1 text-sm font-medium text-zinc-900 hover:underline sm:flex">
          {link.label}
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const latest = useApi((signal) => productsApi.list({ active: 1, sort: 'latest', per_page: 8 }, signal), []);
  const all = useApi((signal) => productsApi.list({ active: 1, in_stock: 1, sort: 'price_desc', per_page: 24 }, signal), []);
  const categories = useApi((signal) => categoriesApi.list(signal), []);
  const brands = useApi((signal) => brandsApi.list(signal), []);

  const latestProducts = latest.data?.data ?? [];
  const pool = all.data?.data ?? [];

  // One representative image per category (from in-stock products).
  const categoryTiles = useMemo(() => {
    const cats = (categories.data ?? []).filter((c) => (c.active_products_count ?? 0) > 0);
    return cats.map((c) => ({ ...c, image: [...pool, ...latestProducts].find((p) => p.category_id === c.id)?.image_url }));
  }, [categories.data, pool, latestProducts]);

  const activeBrands = (brands.data ?? []).filter((b) => (b.active_products_count ?? 0) > 0);

  return (
    <>
      <HeroCarousel />

      {/* Service highlights */}
      <section className="border-b border-zinc-200">
        <div className="container-page grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {[
            ['truck', 'Free shipping', `On orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}`],
            ['refresh', 'Easy returns', '30-day return policy'],
            ['shield', 'Secure shopping', 'Your data is protected'],
            ['headset', 'Customer support', 'Here to help, every weekday'],
          ].map(([icon, title, text]) => (
            <div key={title} className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-800">
                <Icon name={icon} className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-zinc-900">{title}</p>
                <p className="text-xs text-zinc-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categoryTiles.length > 0 && (
        <section id="categories" className="container-page scroll-mt-32 pt-16">
          <Slider
            ariaLabel="Shop by category"
            itemClassName="w-[calc((100%-1rem)/1.6)] sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]"
            header={
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">Shop by category</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Find exactly what you're looking for.{' '}
                  <Link to="/shop" className="font-medium text-zinc-900 underline-offset-2 hover:underline">
                    View all products
                  </Link>
                </p>
              </div>
            }
          >
            {categoryTiles.map((c) => (
              <Link key={c.id} to={`/shop?category=${c.id}`} className="group block overflow-hidden rounded-lg border border-zinc-200 bg-white transition hover:border-zinc-400">
                <div className="aspect-square overflow-hidden bg-zinc-100">
                  <ProductImage src={c.image} alt={c.name} className="h-full w-full transition duration-500 group-hover:scale-105" />
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">{c.name}</p>
                    <p className="text-xs text-zinc-500">{c.active_products_count} products</p>
                  </div>
                  <Icon name="arrowRight" className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-zinc-900" />
                </div>
              </Link>
            ))}
          </Slider>
        </section>
      )}

      {/* New arrivals */}
      <section className="container-page pt-16">
        <SectionHeading title="New arrivals" subtitle="The latest additions to our store." link={{ to: '/shop?sort=latest', label: 'Shop new arrivals' }} />
        {latest.error ? (
          <ErrorState title="Couldn't load products" message={latest.error.message} onRetry={latest.retry} />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {latest.loading ? Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />) : latestProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Brand strip */}
      {activeBrands.length > 0 && (
        <section className="container-page pt-16">
          <div className="relative overflow-hidden rounded-2xl bg-brand-100 px-6 py-10 text-zinc-900 sm:px-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Shop by brand</h2>
                <p className="mt-1 text-sm text-zinc-600">Explore collections from the makers we partner with.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeBrands.map((b) => (
                  <Link key={b.id} to={`/shop?brand=${b.id}`} className="rounded-full border border-white bg-white px-5 py-2 text-sm font-semibold text-zinc-800 shadow-sm transition hover:border-brand-500 hover:bg-brand-500 hover:text-white">
                    {b.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
