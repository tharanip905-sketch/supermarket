import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductRail({
  title,
  subtitle,
  viewAllLink = '/shop',
  products = [],
  sideBanner,
  accentBadge,
  mobileLimit = 4,
}) {
  const railRef = useRef(null);

  function scrollRail(direction) {
    if (!railRef.current) return;
    const distance = Math.max(320, railRef.current.clientWidth * 0.75);
    railRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  }

  if (!products.length) return null;

  return (
    <section className="bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-3 sm:p-5">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-display font-bold text-base sm:text-xl text-slate-900 truncate">
              {title}
            </h2>
            {accentBadge && (
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded bg-orange-100 text-orange-700 text-[10px] font-extrabold uppercase tracking-wider">
                {accentBadge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
          )}
        </div>

        <Link
          to={viewAllLink}
          aria-label={`View all ${title}`}
          className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] sm:text-xs font-bold shadow-sm transition shrink-0"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Mobile: Natural 2-column vertical flow (no horizontal nested scrollbars) */}
      <div className="grid grid-cols-2 gap-2.5 md:hidden">
        {products.slice(0, mobileLimit).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Desktop / Tablet: Flipkart-style crisp horizontal shelf + optional side promo */}
      <div className="hidden md:grid md:grid-cols-12 gap-3.5 items-stretch">
        <div className={`${sideBanner ? 'md:col-span-9 xl:col-span-10' : 'md:col-span-12'} relative group`}>
          <div
            ref={railRef}
            className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth pb-1"
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="w-[205px] lg:w-[218px] shrink-0"
              >
                <ProductCard product={product} compact />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollRail('left')}
            aria-label={`Scroll ${title} left`}
            className="opacity-0 group-hover:opacity-100 transition absolute left-0 top-1/2 -translate-y-1/2 h-16 w-8 rounded-r-md bg-white/95 hover:bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-700 z-10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail('right')}
            aria-label={`Scroll ${title} right`}
            className="opacity-0 group-hover:opacity-100 transition absolute right-0 top-1/2 -translate-y-1/2 h-16 w-8 rounded-l-md bg-white/95 hover:bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-700 z-10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {sideBanner && (
          <Link
            to={sideBanner.ctaLink || '/shop'}
            className="md:col-span-3 xl:col-span-2 flex flex-col justify-between rounded-md overflow-hidden border border-amber-200 bg-gradient-to-b from-amber-50 to-orange-100 p-4 text-center group hover:shadow-md transition"
          >
            <div className="space-y-1">
              <span className="inline-block px-2 py-0.5 rounded bg-orange-600 text-white text-[10px] font-extrabold uppercase">
                {sideBanner.badge || 'DEAL'}
              </span>
              <h3 className="font-display font-extrabold text-base text-slate-900 leading-snug pt-1">
                {sideBanner.title}
              </h3>
              <p className="text-[11px] text-slate-700 line-clamp-2">{sideBanner.subtitle}</p>
            </div>
            <img
              src={sideBanner.image}
              alt={sideBanner.title}
              loading="lazy"
              className="w-full h-32 object-cover rounded-md my-2 group-hover:scale-[1.03] transition"
            />
            <span className="inline-flex items-center justify-center gap-1 rounded bg-emerald-700 text-white text-xs font-bold py-2 px-3">
              {sideBanner.ctaText || 'Shop Now'} <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}
