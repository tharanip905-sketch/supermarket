import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Leaf,
  BadgePercent,
  Truck,
  ShieldCheck,
  Star,
  MailCheck,
  Info,
  Sparkles,
  IceCream,
  BookOpen,
  Award,
} from 'lucide-react';
import HeroSection from '../components/HeroSection';
import CategoryCard from '../components/CategoryCard';
import ProductGrid from '../components/ProductGrid';
import ProduceBackdrop from '../components/ProduceBackdrop';
import { useStore } from '../store/useStore';
import { CUSTOMER_TESTIMONIALS, POPULAR_BRANDS } from '../data/demoCatalog';

export default function HomePage() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const banners = useStore((s) => s.banners);
  const usingDemoCatalog = useStore((s) => s.usingDemoCatalog);
  const catalogLoading = useStore((s) => s.catalogLoading);
  const addToast = useStore((s) => s.addToast);

  const offerProducts = products
    .filter((p) => p.discountedPrice && p.discountedPrice < p.price)
    .slice(0, 4);

  const fruitsAndVegProducts = products
    .filter((p) => p.categoryId === 'fruits' || p.categoryId === 'vegetables')
    .slice(0, 4);

  const iceCreamProducts = products
    .filter((p) => p.categoryId === 'ice-creams-frozen')
    .slice(0, 4);

  const beautyAndCareProducts = products
    .filter((p) => p.categoryId === 'beauty-cosmetics' || p.categoryId === 'personal-care')
    .slice(0, 4);

  const stationeryProducts = products
    .filter((p) => p.categoryId === 'stationery-school')
    .slice(0, 4);

  const bestSellers = products
    .filter((p) => p.isBestSeller)
    .slice(0, 8);

  const newArrivals = [...products]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4);

  function getCategoryCount(catId) {
    return products.filter((p) => p.categoryId === catId).length;
  }

  function handleNewsletter(e) {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      addToast({
        type: 'error',
        title: 'Invalid Email',
        message: 'Please enter a valid email address.',
      });
      return;
    }
    setSubscribed(true);
    setNewsletterEmail('');
    addToast({
      type: 'success',
      title: 'Subscribed to AVRION Weekly Offers',
      message: 'Use code AVRION10 for 10% off your next basket.',
    });
  }

  const whyChooseUsItems = [
    {
      title: 'Fresh Products',
      desc: 'Daily farm-sourced fruits, crisp vegetables, dairy, and quality-checked groceries.',
      icon: Leaf,
      color: 'bg-emerald-100 text-emerald-700',
    },
    {
      title: 'Best Prices',
      desc: 'Everyday supermarket savings, bundle deals, and instant coupon codes.',
      icon: BadgePercent,
      color: 'bg-amber-100 text-orange-600',
    },
    {
      title: 'Fast Delivery',
      desc: 'Express 90-minute or scheduled doorstep slots right to your home.',
      icon: Truck,
      color: 'bg-emerald-100 text-emerald-800',
    },
    {
      title: 'Secure Payments',
      desc: 'Server-verified Razorpay UPI/card payments and convenient Cash on Delivery.',
      icon: ShieldCheck,
      color: 'bg-orange-100 text-orange-600',
    },
  ];

  return (
    <div>
      {/* 1. MAIN SUPERMARKET HERO BANNER */}
      <HeroSection />

      {usingDemoCatalog && (
        <div className="bg-[#FAF8F2] pt-6">
          <div className="max-w-7xl mx-auto px-4">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950">
              <p className="flex items-center gap-2">
                <Info className="w-4 h-4 text-orange-500 shrink-0" />
                <span>
                  <strong>All-in-One Sample Catalog:</strong> Showing {products.length} products
                  across {categories.length} categories. Seed Firestore via the Admin Console to go live.
                </span>
              </p>
              <Link to="/shop" className="text-emerald-800 hover:underline font-bold">
                Browse Catalog →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 2. SHOP BY CATEGORIES (23 Categories) */}
      <section
        id="categories"
        className="relative bg-emerald-50/90 border-y border-emerald-900/10 py-16 mt-6 overflow-hidden"
      >
        <ProduceBackdrop variant="green" />
        <div className="max-w-7xl mx-auto px-4 space-y-8 relative z-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Shop By Categories
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-950 mt-1">
                Explore All {categories.length} Shopping Departments
              </h2>
            </div>
            <Link to="/shop" className="btn-outline text-xs py-2.5 px-4">
              View All Products <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                productCount={getCategoryCount(cat.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. TODAY'S BEST OFFERS */}
      <section className="relative bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 space-y-10 relative z-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="text-white">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" /> Limited Time Deals
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl drop-shadow-sm">
                Today&apos;s Best Offers
              </h2>
              <p className="text-sm text-amber-50 mt-1">
                Fresh seasonal discounts and promo codes across daily essentials.
              </p>
            </div>
            <Link
              to="/shop?sort=price-asc"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-orange-700 font-bold text-xs px-5 py-3 shadow-md hover:bg-amber-50 transition"
            >
              Grab All Deals <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {banners
              .filter((b) => b.active !== false)
              .slice(0, 2)
              .map((banner, idx) => (
                <div
                  key={banner.id}
                  className="bg-white rounded-3xl overflow-hidden shadow-card-hover grid grid-cols-1 sm:grid-cols-12 items-stretch"
                >
                  <div className="sm:col-span-5 h-44 sm:h-auto overflow-hidden">
                    <img
                      src={
                        idx === 0
                          ? '/images/offer-fresh-produce.jpg'
                          : '/images/supermart-hero.jpg'
                      }
                      alt={banner.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-orange-100 text-orange-700">
                        {banner.badge}
                      </span>
                      <h3 className="font-display font-bold text-lg text-slate-900">
                        {banner.title}
                      </h3>
                      <p className="text-xs text-slate-600">{banner.subtitle}</p>
                    </div>
                    <Link
                      to={banner.ctaLink || '/shop'}
                      className="btn-primary text-xs py-2.5 px-4 w-fit"
                    >
                      {banner.ctaText || 'Shop Offer'} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
          </div>

          <ProductGrid products={offerProducts} loading={catalogLoading} />
        </div>
      </section>

      {/* 4. FRESH FRUITS AND VEGETABLES */}
      <section className="bg-white py-14 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Farm-Fresh Harvest
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-1">
                Fresh Fruits and Vegetables
              </h2>
            </div>
            <div className="flex gap-3 text-xs font-bold">
              <Link to="/category/fruits" className="text-emerald-700 hover:underline">
                Shop Fruits →
              </Link>
              <Link to="/category/vegetables" className="text-orange-600 hover:underline">
                Shop Vegetables →
              </Link>
            </div>
          </div>
          <ProductGrid products={fruitsAndVegProducts} loading={catalogLoading} />
        </div>
      </section>

      {/* 5. ICE CREAM SPECIALS */}
      <section className="bg-[#FFFDF5] py-14 border-b border-amber-100">
        <div className="max-w-7xl mx-auto px-4 space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-600 flex items-center gap-1.5">
                <IceCream className="w-3.5 h-3.5" /> Frozen Delights
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-1">
                Ice Cream Specials &amp; Frozen Foods
              </h2>
            </div>
            <Link to="/category/ice-creams-frozen" className="text-xs font-bold text-emerald-700 hover:underline">
              Explore all ice creams →
            </Link>
          </div>
          <ProductGrid products={iceCreamProducts} loading={catalogLoading} />
        </div>
      </section>

      {/* 6. BEAUTY AND PERSONAL CARE */}
      <section className="bg-emerald-50/50 py-14 border-b border-emerald-900/10">
        <div className="max-w-7xl mx-auto px-4 space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Daily Glow &amp; Hygiene
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-1">
                Beauty and Personal Care
              </h2>
            </div>
            <div className="flex gap-3 text-xs font-bold">
              <Link to="/category/beauty-cosmetics" className="text-emerald-700 hover:underline">
                Beauty →
              </Link>
              <Link to="/category/personal-care" className="text-orange-600 hover:underline">
                Personal Care →
              </Link>
            </div>
          </div>
          <ProductGrid products={beautyAndCareProducts} loading={catalogLoading} />
        </div>
      </section>

      {/* 7. STATIONERY AND SCHOOL SUPPLIES */}
      <section className="bg-white py-14 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-600 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Study &amp; Office
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-1">
                Stationery and School Supplies
              </h2>
            </div>
            <Link to="/category/stationery-school" className="text-xs font-bold text-emerald-700 hover:underline">
              Shop Stationery →
            </Link>
          </div>
          <ProductGrid products={stationeryProducts} loading={catalogLoading} />
        </div>
      </section>

      {/* 8. BEST-SELLING PRODUCTS */}
      <section className="bg-[#FAF8F2] py-16 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-600 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> Customer Favorites
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-1">
                Best-Selling Products
              </h2>
            </div>
            <Link to="/shop?sort=popularity" className="text-xs font-bold text-emerald-700 hover:underline">
              Shop all best sellers →
            </Link>
          </div>
          <ProductGrid products={bestSellers} loading={catalogLoading} />
        </div>
      </section>

      {/* 9. NEW ARRIVALS */}
      <section className="bg-white py-14 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Just Landed
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-1">
                New Arrivals Across Departments
              </h2>
            </div>
            <Link to="/shop?sort=newest" className="text-xs font-bold text-emerald-700 hover:underline">
              See all new arrivals →
            </Link>
          </div>
          <ProductGrid products={newArrivals} loading={catalogLoading} />
        </div>
      </section>

      {/* 10. POPULAR BRANDS */}
      <section className="bg-emerald-50/60 py-14 border-b border-emerald-900/10">
        <div className="max-w-7xl mx-auto px-4 space-y-7">
          <div className="text-center max-w-xl mx-auto space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Trusted Quality
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-950">
              Popular Brands at AVRION
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {POPULAR_BRANDS.map((brand) => (
              <Link
                key={brand.name}
                to={`/shop?q=${encodeURIComponent(brand.name)}`}
                className="bg-white rounded-2xl border border-emerald-900/10 shadow-card p-5 text-center hover:-translate-y-1 hover:shadow-card-hover transition"
              >
                <p className="font-display font-extrabold text-sm sm:text-base text-emerald-900">
                  {brand.name}
                </p>
                <p className="text-xs text-orange-600 font-semibold mt-1">{brand.tagline}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 11. WHY CHOOSE AVRION */}
      <section className="relative bg-[#E6F7EE] border-b border-emerald-900/10 py-16 overflow-hidden">
        <ProduceBackdrop variant="green" />
        <div className="max-w-7xl mx-auto px-4 space-y-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              The AVRION Promise
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-950">
              Why Choose AVRION Supermarket?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyChooseUsItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl border border-emerald-900/10 shadow-card p-6 space-y-3"
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. CUSTOMER REVIEWS & NEWSLETTER */}
      <section className="relative bg-[#FAF6EC] py-16 overflow-hidden">
        <ProduceBackdrop variant="warm" />
        <div className="max-w-7xl mx-auto px-4 space-y-14 relative z-10">
          <div className="space-y-8">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                Verified Shoppers
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                Customer Reviews
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {CUSTOMER_TESTIMONIALS.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-amber-900/10 shadow-card p-6 space-y-4"
                >
                  <div className="flex items-center gap-1">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-900">{item.name}</p>
                    <p className="text-[11px] font-medium text-emerald-700">{item.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 rounded-3xl p-8 sm:p-10 text-center text-white shadow-card-hover max-w-4xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-amber-200 text-xs font-bold">
              Weekly Supermarket Flyers &amp; Coupons
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              Get Fresh Deals Delivered to Your Inbox
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-lg mx-auto">
              Subscribe for weekend produce discounts, pantry bundle offers, and exclusive member promo codes.
            </p>

            {subscribed ? (
              <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-emerald-900 text-sm font-semibold">
                <MailCheck className="w-4 h-4 text-emerald-600" />
                Subscribed! Use code <strong className="text-orange-600">AVRION10</strong> at checkout.
              </div>
            ) : (
              <form
                onSubmit={handleNewsletter}
                className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-1"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-xl bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none"
                />
                <button
                  type="submit"
                  className="btn-accent px-6 py-3 shrink-0"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
