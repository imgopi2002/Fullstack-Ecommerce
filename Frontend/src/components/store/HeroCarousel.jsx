import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';
import { ArrivalsIllustration, DeliveryIllustration, ShoppingIllustration } from './HeroIllustrations.jsx';
import { formatPrice } from '../../utils/format.js';
import { FREE_SHIPPING_THRESHOLD } from '../../utils/store.js';

const SLIDES = [
  {
    key: 'shop',
    eyebrow: 'Shop from anywhere',
    title: ['Online', 'Shopping'],
    text: 'Audio, wearables, outdoor gear and home essentials from brands we trust, delivered to your door.',
    cta: { label: 'Shop now', to: '/shop' },
    secondary: { label: 'Browse categories', href: '#categories' },
    bg: 'bg-[#fff6f6]',
    blob: 'bg-[#fde3e4]',
    button: 'bg-[#f8b934] text-[#2b2559] hover:bg-[#f2a915]',
    dot: 'bg-[#f06e73]',
    Art: ShoppingIllustration,
  },
  {
    key: 'delivery',
    eyebrow: 'Fast & free',
    title: ['Free', 'Delivery'],
    text: `Free shipping on every order over ${formatPrice(FREE_SHIPPING_THRESHOLD)}, with easy 30-day returns if it's not quite right.`,
    cta: { label: 'Start shopping', to: '/shop?in_stock=1' },
    bg: 'bg-[#f3f7ff]',
    blob: 'bg-[#dfeafe]',
    button: 'bg-[#3d6fe0] text-white hover:bg-[#2f58bb]',
    dot: 'bg-[#3d6fe0]',
    Art: DeliveryIllustration,
  },
  {
    key: 'new',
    eyebrow: 'Just landed',
    title: ['New', 'Arrivals'],
    text: 'Fresh picks added every week. Be the first to discover the latest products in the store.',
    cta: { label: 'See what’s new', to: '/shop?sort=latest' },
    bg: 'bg-[#fffaf0]',
    blob: 'bg-[#ffefc7]',
    button: 'bg-[#f06e73] text-white hover:bg-[#dc5a60]',
    dot: 'bg-[#f5a524]',
    Art: ArrivalsIllustration,
  },
];

const INTERVAL = 6000;

/** Homepage hero: illustrated, auto-advancing banner carousel with dots, arrows and swipe. */
export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const count = SLIDES.length;

  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => go(index + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, paused, go]);

  const current = SLIDES[index];

  return (
    <section
      className={`relative overflow-hidden transition-colors duration-700 ${current.bg}`}
      aria-roledescription="carousel"
      aria-label="Featured"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* soft corner shape behind the copy */}
      <div className={`pointer-events-none absolute -left-24 -top-24 h-[26rem] w-[26rem] rounded-full opacity-80 blur-0 transition-colors duration-700 sm:h-[34rem] sm:w-[34rem] ${current.blob}`} aria-hidden="true" />

      <div className="relative">
        <div className="flex transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${index * 100}%)` }}>
          {SLIDES.map((s, i) => (
            <div
              key={s.key}
              className="w-full shrink-0"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={i !== index}
              inert={i !== index ? '' : undefined}
            >
              <div className="container-page grid grid-cols-1 items-center gap-6 pb-16 pt-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-10 md:pb-20 md:pt-12 lg:pt-14">
                <div className="order-2 text-center md:order-1 md:text-left">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f06e73]">{s.eyebrow}</p>
                  <h1 className="mt-3 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-[#2b2559] sm:text-6xl lg:text-7xl">
                    {s.title[0]}
                    <br />
                    {s.title[1]}
                  </h1>
                  <p className="mx-auto mt-5 max-w-md text-base font-medium leading-relaxed text-[#2b2559]/75 md:mx-0 lg:text-lg">{s.text}</p>
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                    <Link to={s.cta.to} className={`inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-base font-semibold shadow-sm transition ${s.button}`}>
                      {s.cta.label}
                      <Icon name="arrowRight" className="h-4 w-4" />
                    </Link>
                    {s.secondary && (
                      <a href={s.secondary.href} className="rounded-full px-5 py-3.5 text-sm font-semibold text-[#2b2559] underline-offset-4 hover:underline">
                        {s.secondary.label}
                      </a>
                    )}
                  </div>
                </div>
                <div className="order-1 md:order-2">
                  <s.Art className="mx-auto h-auto w-full max-w-[22rem] sm:max-w-md md:max-w-none lg:max-w-[34rem]" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dots, with prev/next arrows from tablet width up */}
        <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-3 md:bottom-7">
          <button type="button" onClick={() => go(index - 1)} className="hidden h-9 w-9 place-items-center rounded-full bg-white/80 text-[#2b2559] shadow-sm ring-1 ring-black/5 transition hover:bg-white md:grid" aria-label="Previous slide">
            <Icon name="chevronLeft" className="h-4 w-4" />
          </button>
          {SLIDES.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index}
              className={`h-2.5 rounded-full transition-all duration-300 ${i === index ? `w-8 ${current.dot}` : 'w-2.5 bg-[#2b2559]/20 hover:bg-[#2b2559]/40'}`}
            />
          ))}
          <button type="button" onClick={() => go(index + 1)} className="hidden h-9 w-9 place-items-center rounded-full bg-white/80 text-[#2b2559] shadow-sm ring-1 ring-black/5 transition hover:bg-white md:grid" aria-label="Next slide">
            <Icon name="chevronRight" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
