import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Leaf,
  BadgePercent,
  Store,
  ShieldCheck,
  Star,
  MailCheck,
  ShoppingCart,
  Zap,
} from 'lucide-react';
import HeroSection from '../components/HeroSection';
import CategoryCard from '../components/CategoryCard';
import ProductRail from '../components/ProductRail';
import { useStore } from '../store/useStore';
import { CUSTOMER_TESTIMONIALS } from '../data/demoCatalog';
import { formatCurrency } from '../utils/format';

export default function HomePage() {
  const navigate = useNavigate();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const banners = useStore((s) => s.banners);
  const addToCart = useStore((s) => s.addToCart);
  const addToast = useStore((s) => s.addToast);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 10);
  const trendingNow = products.filter((p) => p.isTrending).slice(0, 10);
  const todaysDeals = [...products]
    .filter((p) => (p.discount || 0) > 0)
    .sort((a, b) => (b.discount || 0) - (a.discount || 0))
    .slice(0, 10);
  const newArrivals = [...products]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 10);
  const recommended = products.filter((p) => p.isFeatured).slice(0, 10);

  const groceryEssentials = products
    .filter((p) => p.categoryId === 'grocery-food-essentials')
    .slice(0, 10);
  const beautyPersonalCare = products
    .filter((p) => p.categoryId === 'beauty-cosmetics' || p.categoryId === 'personal-care')
    .slice(0, 10);
  const iceCreamsFrozen = products
    .filter((p) => p.categoryId === 'ice-creams-frozen')
    .slice(0, 10);
  const stationerySupplies = products
    .filter((p) => p.categoryId === 'stationery-school')
    .slice(0, 10);
  const homeKitchen = products
    .filter((p) => p.categoryId === 'home-kitchen')
    .slice(0, 10);

  const quickLifestylePicks = [
    'av-groc-11',
    'av-home-05',
    'av-elec-05',
    'av-bev-04',
    'av-elec-01',
    'av-elec-02',
    'nx-home-01',
    'nx-bev-01',
  ]
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  const quickAisles = [
    {
      label: 'Puja Needs',
      image: '/images/grocery/puja-essentials.jpg',
      link: '/category/grocery-food-essentials?sub=puja-needs',
    },
    {
      label: 'Kitchen Tools',
      image: '/images/home-kitchen/kitchen-chopper-blender.jpg',
      link: '/category/home-kitchen?sub=kitchen-tools',
    },
    {
      label: 'Phone Accessories',
      image: '/images/electronics/phone-charger-earphones.jpg',
      link: '/category/electronics-accessories?sub=mobile-power',
    },
    {
      label: 'Cold Drinks & Ice',
      image: '/images/beverages/cold-drinks-ice-mixer.jpg',
      link: '/category/snacks-beverages?sub=juices-soft-drinks',
    },
    {
      label: 'Fruits & Veggies',
      image: '/images/offer-fresh-produce.jpg',
      link: '/category/fruits',
    },
    {
      label: 'Milk, Curd & Eggs',
      image: '/images/dairy/farm-milk.jpg',
      link: '/category/dairy-eggs',
    },
    {
      label: 'Ice Creams',
      image: '/images/ice-creams/chocolate-tub.jpg',
      link: '/category/ice-creams-frozen',
    },
    {
      label: 'Emergency Care',
      image: '/images/health/first-aid-kit.jpg',
      link: '/category/health-wellness',
    },
  ];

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
      message: 'Use code AVRION10 for 10% off your store pickup order.',
    });
  }

  const promoGrid = [
    {
      title: 'Morning Harvest Fruits & Veggies',
      badge: 'MIN 15% OFF',
      subtitle: 'Fresh farm apples, tomatoes & greens',
      link: '/category/fruits',
      image: '/images/offer-fresh-produce.jpg',
      bg: 'from-emerald-700 to-emerald-900',
    },
    {
      title: 'Ice Creams & Frozen Treats',
      badge: 'COOL SAVINGS',
      subtitle: 'Family tubs, cones, sticks & kulfi',
      link: '/category/ice-creams-frozen',
      image: '/images/categories/ice-creams.jpg',
      bg: 'from-orange-500 to-amber-600',
    },
    {
      title: 'Beauty, Skincare & Grooming',
      badge: 'TOP PICKS',
      subtitle: 'Daily face wash, serums & bath essentials',
      link: '/category/beauty-cosmetics',
      image: '/images/categories/beauty.jpg',
      bg: 'from-emerald-800 to-slate-900',
    },
  ];

  const bentoBlocks = [
    {
      title: 'Pantry & Daily Grocery',
      link: '/category/grocery-food-essentials',
      items: groceryEssentials.slice(0, 4),
    },
    {
      title: 'Beauty & Personal Care',
      link: '/category/beauty-cosmetics',
      items: beautyPersonalCare.slice(0, 4),
    },
    {
      title: 'Stationery & Home Kitchen',
      link: '/category/home-kitchen',
      items: [...stationerySupplies.slice(0, 2), ...homeKitchen.slice(0, 2)],
    },
  ];

  const whyChooseUsItems = [
    {
      title: 'Fresh Products Daily',
      desc: 'Farm-sourced fruits, crisp vegetables, chilled dairy, and sealed staples.',
      icon: Leaf,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Transparent Indian MRP',
      desc: 'Clear selling prices, per-kg/litre unit rates, and genuine supermarket savings.',
      icon: BadgePercent,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      title: 'Express Store Pickup',
      desc: 'Reserve online and collect packed bags at our counter with ₹0 pickup fee.',
      icon: Store,
      color: 'bg-emerald-50 text-emerald-800',
    },
    {
      title: 'Pay Online or Store Cash',
      desc: 'Verified Razorpay online payments or Cash at Store with printable PDF bills.',
      icon: ShieldCheck,
      color: 'bg-amber-50 text-orange-600',
    },
  ];

  const activeDealBanner = banners.find((b) => b.active !== false);

  return (
    <div className="bg-[#F1F4F2] pb-8">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 pt-3 space-y-3.5">
        {/* 1. HERO BANNER CAROUSEL */}
        <HeroSection />

        {/* QUICK SUPERMARKET AISLES (BLINKIT-STYLE SHORTCUTS) */}
        <section className="bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h2 className="font-display font-bold text-sm sm:text-base text-slate-900">
              Quick Everyday Aisles • Ready for Store Pickup
            </h2>
            <Link to="/shop" className="text-[11px] font-bold text-emerald-700 hover:underline">
              All {categories.length} Aisles →
            </Link>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-3">
            {quickAisles.map((aisle) => (
              <Link
                key={aisle.label}
                to={aisle.link}
                className="group flex flex-col items-center text-center gap-1.5 p-1.5 rounded-md border border-transparent hover:border-emerald-200 hover:bg-emerald-50/50 transition"
              >
                <div className="w-full aspect-square rounded-lg overflow-hidden bg-[#FAF8F2] border border-slate-200/70">
                  <img
                    src={aisle.image}
                    alt={aisle.label}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                </div>
                <span className="text-[10px] sm:text-xs font-semibold text-slate-800 group-hover:text-emerald-800 leading-tight line-clamp-2">
                  {aisle.label}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* QUICK-PICK: PUJA, KITCHEN TOOLS, PHONE ACCESSORIES & COLD DRINKS */}
        <ProductRail
          title="Puja, Kitchen Tools, Phone Tech & Chilled Drinks"
          subtitle="Instant everyday supermarket picks ready at our express pickup desk"
          accentBadge="NEW QUICK PICKS"
          viewAllLink="/shop?sort=newest"
          products={quickLifestylePicks}
        />

        {/* 2. TODAY'S DEALS (WITH RIGHT PROMO TILE) */}
        <ProductRail
          title="Today's Deals"
          subtitle="Top supermarket price drops & genuine MRP savings"
          accentBadge="VALUE DEALS"
          viewAllLink="/shop?sort=price-asc"
          products={todaysDeals}
          sideBanner={{
            badge: activeDealBanner?.badge || 'AVRION DEALS',
            title: activeDealBanner?.title || 'Weekend Produce & Pantry Saver',
            subtitle:
              activeDealBanner?.subtitle ||
              'Use code AVRION10 at checkout for extra savings on store pickup.',
            image: '/images/offer-fresh-produce.jpg',
            ctaText: activeDealBanner?.ctaText || 'Grab Deals',
            ctaLink: activeDealBanner?.ctaLink || '/shop?sort=price-asc',
          }}
        />

        {/* 3. THREE-COLUMN PROMO BANNER STRIP */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3.5">
          {promoGrid.map((card) => (
            <Link
              key={card.title}
              to={card.link}
              className={`relative rounded-md overflow-hidden bg-gradient-to-r ${card.bg} text-white h-36 sm:h-44 flex items-center shadow-sm group`}
            >
              <img
                src={card.image}
                alt={card.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition duration-300"
              />
              <div className="relative z-10 p-5 space-y-1.5">
                <span className="inline-block px-2 py-0.5 rounded bg-amber-400 text-emerald-950 text-[10px] font-extrabold uppercase tracking-wider">
                  {card.badge}
                </span>
                <h3 className="font-display font-extrabold text-lg leading-tight">
                  {card.title}
                </h3>
                <p className="text-xs text-white/90">{card.subtitle}</p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 pt-1">
                  Explore <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </span>
              </div>
            </Link>
          ))}
        </section>

        {/* 4. BEST SELLING PRODUCTS */}
        <ProductRail
          title="Best Selling Products"
          subtitle="Most ordered groceries, fresh produce & household favorites"
          viewAllLink="/shop?sort=popularity"
          products={bestSellers}
        />

        {/* 5. FLIPKART-STYLE 3-COLUMN BENTO BOXES (2x2 TOP SELECTIONS) */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          {bentoBlocks.map((block) => (
            <div
              key={block.title}
              className="bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                  {block.title}
                </h3>
                <Link
                  to={block.link}
                  aria-label={`View ${block.title}`}
                  className="w-7 h-7 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {block.items.map((item) => {
                  const salePrice = Number(item.discountedPrice ?? item.price ?? 0);
                  const outOfStock = (item.stock ?? 0) <= 0 || item.available === false;
                  return (
                    <div
                      key={item.id}
                      className="border border-slate-200/80 rounded p-2 hover:border-emerald-500/50 transition group bg-[#FFFDF9] flex flex-col justify-between gap-2"
                    >
                      <Link to={`/product/${item.id}`} className="block">
                        <div className="aspect-square rounded overflow-hidden bg-white mb-2">
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                          />
                        </div>
                        <p className="text-xs font-semibold text-slate-800 truncate group-hover:text-emerald-700">
                          {item.name}
                        </p>
                        <p className="text-xs font-bold text-emerald-700 mt-0.5">
                          {formatCurrency(salePrice)}
                          {item.discount > 0 ? ` • ${item.discount}% off` : ''}
                        </p>
                      </Link>
                      <div className="grid grid-cols-2 gap-1 pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => addToCart(item, 1)}
                          className="inline-flex items-center justify-center gap-0.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold transition disabled:opacity-40"
                        >
                          <ShoppingCart className="w-2.5 h-2.5" /> Add
                        </button>
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => {
                            addToCart(item, 1);
                            navigate('/checkout');
                          }}
                          className="inline-flex items-center justify-center gap-0.5 py-1 rounded bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-bold transition disabled:opacity-40"
                        >
                          <Zap className="w-2.5 h-2.5" /> Buy
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* 6. TRENDING NOW */}
        <ProductRail
          title="Trending Now"
          subtitle="Fast-moving supermarket picks this week"
          viewAllLink="/shop?sort=rating"
          products={trendingNow}
        />

        {/* 7. NEW ARRIVALS */}
        <ProductRail
          title="New Arrivals"
          subtitle="Freshly added essentials across AVRION departments"
          viewAllLink="/shop?sort=newest"
          products={newArrivals}
        />

        {/* 8. RECOMMENDED PRODUCTS */}
        <ProductRail
          title="Recommended Products"
          subtitle="Handpicked everyday value bundles for your family"
          viewAllLink="/shop"
          products={recommended}
        />

        {/* 9. GROCERY ESSENTIALS */}
        <ProductRail
          title="Grocery Essentials"
          subtitle="Rice, atta, dals, cooking oils, spices & pantry staples"
          viewAllLink="/category/grocery-food-essentials"
          products={groceryEssentials}
        />

        {/* 10. BEAUTY & PERSONAL CARE */}
        <ProductRail
          title="Beauty & Personal Care"
          subtitle="Skincare, haircare, bath & daily hygiene"
          viewAllLink="/category/beauty-cosmetics"
          products={beautyPersonalCare}
        />

        {/* 11. ICE CREAMS & FROZEN FOODS */}
        <ProductRail
          title="Ice Creams & Frozen Foods"
          subtitle="Chilled tubs, cones, sticks, kulfi & frozen snacks"
          viewAllLink="/category/ice-creams-frozen"
          products={iceCreamsFrozen}
        />

        {/* 12. STATIONERY & SCHOOL SUPPLIES */}
        <ProductRail
          title="Stationery & School Supplies"
          subtitle="Notebooks, pens, art supplies & desk accessories"
          viewAllLink="/category/stationery-school"
          products={stationerySupplies}
        />

        {/* 13. HOME & KITCHEN */}
        <ProductRail
          title="Home & Kitchen"
          subtitle="Cookware, storage containers, dinnerware & home essentials"
          viewAllLink="/category/home-kitchen"
          products={homeKitchen}
        />

        {/* 14. SHOP BY CATEGORY DIRECTORY (ALL 23 DEPARTMENTS) */}
        <section
          id="categories"
          className="bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                Shop by Category ({categories.length} Departments)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Explore every aisle from fresh farm produce to electronics, fashion &amp; travel gear
              </p>
            </div>
            <Link to="/shop" className="btn-outline py-2 px-4 text-xs">
              Browse Full Catalog <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                productCount={getCategoryCount(cat.id)}
              />
            ))}
          </div>
        </section>

        {/* 15. WHY CHOOSE AVRION */}
        <section className="bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-4 sm:p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-slate-900">
            Why Shop at AVRION SUPERMARKET
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {whyChooseUsItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-md border border-slate-200/80 bg-[#FAF8F2] p-4 space-y-2"
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 16. CUSTOMER REVIEWS + NEWSLETTER */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-8 bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-slate-900">
                Customer Reviews
              </h2>
              <span className="text-xs font-semibold text-emerald-700">Verified Shoppers</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {CUSTOMER_TESTIMONIALS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-md border border-slate-200 bg-[#FAF8F2] p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200">
                    <p className="text-xs font-bold text-slate-900">{item.name}</p>
                    <p className="text-[11px] font-medium text-emerald-700">{item.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-md p-6 text-white flex flex-col justify-between gap-4 shadow-sm">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded bg-amber-400 text-emerald-950 text-[10px] font-extrabold uppercase tracking-wider">
                Store Pickup Deals
              </span>
              <h2 className="font-display font-extrabold text-xl">
                Get Weekly Store Flyers &amp; Coupons
              </h2>
              <p className="text-xs text-emerald-100 leading-relaxed">
                Subscribe for weekend harvest prices and use code <strong className="text-amber-300">AVRION10</strong> on store pickup orders.
              </p>
            </div>

            {subscribed ? (
              <div className="flex items-center gap-2 px-4 py-3 rounded-md bg-white text-emerald-900 text-xs font-bold">
                <MailCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                Subscribed! Apply code AVRION10 at checkout.
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-md bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none"
                />
                <button type="submit" className="btn-accent w-full py-2.5 text-xs">
                  Subscribe for Offers
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
