import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">Error 404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900">Page not found</h1>
      <p className="mt-3 text-zinc-600">Sorry, we couldn't find the page you're looking for.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/" className="btn btn-primary">
          Go to homepage
        </Link>
        <Link to="/shop" className="btn btn-secondary">
          Browse the shop
        </Link>
      </div>
    </div>
  );
}
