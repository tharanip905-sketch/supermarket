import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Tag } from 'lucide-react';

const HERO_SLIDES = [
  {
    id: 'slide-1',
    badge: 'MEGA SUPERMARKET FEST • CODE AVRION10',
    title: 'Fresh Groceries & Daily Essentials',
    subtitle: 'Farm produce, staples, electronics & home picks ready for Express Store Pickup.',
    priceCallout: 'From ₹29 • Save up to 35%',
    ctaText: 'Shop Marketplace',
    ctaLink: '/shop',
    image: '/images/supermart-hero.jpg',
    overlayClass: 'from-emerald-950/90 via-emerald-900/75 to-transparent',
  },
  {
    id: 'slide-2',
    badge: 'MORNING HARVEST • ZERO PICKUP FEE',
    title: 'Farm Fruits, Crisp Veggies & Dairy',
    subtitle: 'Handpicked every morning and packed fresh for your chosen store pickup slot.',
    priceCallout: 'Pay Online or Cash at Store',
    ctaText: 'Explore Fresh Produce',
    ctaLink: '/category/fruits',
    image: '/images/offer-fresh-produce.jpg',
    overlayClass: 'from-slate-950/85 via-emerald-950/70 to-transparent',
  },
  {
    id: 'slide-3',
    badge: 'ICE CREAMS, BEAUTY & HOME KITCHEN',
    title: '23 Departments Under One Roof',
    subtitle: 'Everything You Need, All in One Place — transparent Indian retail prices & PDF bills.',
    priceCallout: 'Browse All Deals',
    ctaText: 'See Today’s Deals',
    ctaLink: '/shop?sort=price-asc',
    image: '/images/categories/ice-creams.jpg',
    overlayClass: 'from-amber-950/85 via-slate-900/70 to-transparent',
  },
];

export default function HeroSection() {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[slideIdx];

  return (
    <section className="relative overflow-hidden bg-white rounded-md border border-slate-200/80 shadow-sm">
      <div className="relative h-[195px] sm:h-[260px] lg:h-[300px] w-full">
        <img
          src={slide.image}
          alt={slide.title}
          className="w-full h-full object-cover"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-r ${slide.overlayClass} flex items-center`}
        >
          <div className="px-4 sm:px-14 lg:px-16 max-w-2xl space-y-2 sm:space-y-3 text-white">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-400 text-emerald-950 text-[9px] sm:text-[11px] font-extrabold uppercase tracking-wider">
              <Tag className="w-3 h-3" /> {slide.badge}
            </span>

            <h1 className="font-display font-extrabold text-lg sm:text-3xl lg:text-4xl leading-tight">
              {slide.title}
            </h1>

            <p className="hidden sm:block text-xs sm:text-sm text-emerald-50/90 max-w-lg line-clamp-2">
              {slide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-0.5">
              <Link
                to={slide.ctaLink}
                className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 hover:bg-orange-600 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold text-white shadow transition"
              >
                {slide.ctaText} <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Link>
              <span className="text-[11px] sm:text-xs font-bold text-amber-300">{slide.priceCallout}</span>
            </div>
          </div>
        </div>

        {/* Signature Flipkart Edge Navigation Tabs */}
        <button
          type="button"
          onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          aria-label="Previous banner"
          className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 h-20 w-9 lg:w-10 rounded-r-md bg-white/95 hover:bg-white text-slate-800 shadow-md items-center justify-center transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
          aria-label="Next banner"
          className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 h-20 w-9 lg:w-10 rounded-l-md bg-white/95 hover:bg-white text-slate-800 shadow-md items-center justify-center transition"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Indicators */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-slate-900/40 px-2.5 py-1 rounded-full">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Show slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === slideIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
