import { Children, useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../ui/Icon.jsx';

/**
 * Horizontal slider built on CSS scroll-snap (native swipe on touch, trackpad scrolling on desktop).
 * Adds prev/next arrows, page dots and optional auto-advance that pauses on hover/focus
 * and is disabled for users who prefer reduced motion.
 *
 * props:
 *  - itemClassName: width classes per slide, e.g. "w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
 *  - autoPlay: ms between slides (0 = off)
 *  - title / subtitle / action: optional header rendered beside the arrows
 */
export default function Slider({ children, itemClassName, autoPlay = 5000, ariaLabel = 'Slider', header }) {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [paused, setPaused] = useState(false);
  const slides = Children.toArray(children);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);
    const total = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth - 0.05));
    setPages(total);
    setPage(el.scrollLeft >= max - 4 ? total - 1 : Math.round(el.scrollLeft / el.clientWidth));
  }, []);

  useEffect(() => {
    measure();
    const el = trackRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, slides.length]);

  /** Scroll by whole slides so the snap lands cleanly. */
  const step = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const first = el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const slideWidth = first ? first.getBoundingClientRect().width + gap : el.clientWidth;
    const perView = Math.max(1, Math.floor((el.clientWidth + gap) / slideWidth));
    el.scrollBy({ left: direction * perView * slideWidth, behavior: 'smooth' });
  };

  const goToPage = (index) => {
    const el = trackRef.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: 'smooth' });
  };

  // Auto-advance; loops back to the start after the last page.
  useEffect(() => {
    if (!autoPlay || paused || pages <= 1) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 4) el.scrollTo({ left: 0, behavior: 'smooth' });
      else step(1);
    }, autoPlay);
    return () => clearInterval(t);
  }, [autoPlay, paused, pages]); // eslint-disable-line react-hooks/exhaustive-deps

  const arrow = 'grid h-10 w-10 place-items-center rounded-full border border-zinc-300 bg-white text-zinc-800 transition hover:border-brand-500 hover:bg-brand-500 hover:text-white disabled:pointer-events-none disabled:opacity-35';

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <div className="mb-8 flex items-end justify-between gap-4">
        <div className="min-w-0">{header}</div>
        {pages > 1 && (
          <div className="flex shrink-0 gap-2">
            <button type="button" className={arrow} onClick={() => step(-1)} disabled={!canPrev} aria-label="Previous">
              <Icon name="chevronLeft" className="h-5 w-5" />
            </button>
            <button type="button" className={arrow} onClick={() => step(1)} disabled={!canNext} aria-label="Next">
              <Icon name="chevronRight" className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={trackRef}
        onScroll={measure}
        className="-mx-1 flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto scroll-smooth px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div key={slide.key ?? i} className={`shrink-0 snap-start ${itemClassName}`} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
            {slide}
          </div>
        ))}
      </div>

      {pages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goToPage(i)}
              aria-label={`Go to slide group ${i + 1}`}
              aria-current={i === page}
              className={`h-1.5 rounded-full transition-all ${i === page ? 'w-8 bg-brand-500' : 'w-4 bg-zinc-300 hover:bg-zinc-400'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
