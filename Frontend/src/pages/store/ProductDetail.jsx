import { Link, useParams } from 'react-router-dom';
import { productsApi } from '../../api/catalog.js';
import { useApi } from '../../hooks/useApi.js';
import ProductDetailView from '../../components/store/ProductDetailView.jsx';
import { EmptyState, ErrorState } from '../../components/ui/Feedback.jsx';

function DetailSkeleton() {
  return (
    <div className="container-page grid grid-cols-1 animate-pulse gap-12 py-10 md:grid-cols-2">
      <div className="aspect-square rounded-lg bg-zinc-100" />
      <div className="space-y-4 pt-4">
        <div className="h-3 w-24 rounded bg-zinc-100" />
        <div className="h-8 w-3/4 rounded bg-zinc-100" />
        <div className="h-6 w-28 rounded bg-zinc-100" />
        <div className="h-24 rounded bg-zinc-100" />
        <div className="h-11 w-60 rounded bg-zinc-100" />
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { data: product, loading, error, retry } = useApi((signal) => productsApi.get(id, signal), [id]);
  const related = useApi(
    (signal) => (product ? productsApi.list({ active: 1, category_id: product.category_id, exclude: product.id, per_page: 4 }, signal) : Promise.resolve(null)),
    [product?.id],
  );
  if (loading) return <DetailSkeleton />;

  if (error?.status === 404) {
    return (
      <div className="container-page py-16">
        <EmptyState icon="search" title="Product not found" action={<Link to="/shop" className="btn btn-primary">Back to shop</Link>}>
          This product may have been removed or is no longer available.
        </EmptyState>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-page py-16">
        <ErrorState title="Couldn't load this product" message={error.message} onRetry={retry} />
      </div>
    );
  }

  return <ProductDetailView key={product.id} product={product} related={related.data?.data ?? []} />;
}
