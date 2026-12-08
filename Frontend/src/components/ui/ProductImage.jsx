import { useEffect, useState } from 'react';

/** <img> with a neutral placeholder when there's no image or it fails to load. */
export default function ProductImage({ src, alt, className = '', fit = 'object-cover' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div className={`grid place-items-center bg-zinc-100 text-zinc-400 ${className}`} aria-label={alt}>
        <svg viewBox="0 0 24 24" className="h-1/3 max-h-16 w-1/3 max-w-16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      </div>
    );
  }

  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`${fit} ${className}`} />;
}
