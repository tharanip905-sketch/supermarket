import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Leaf,
  BadgePercent,
  Store,
  ShieldCheck,
  Star,
  MailCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import HeroSection from '../components/HeroSection';
import CategoryCard from '../components/CategoryCard';
import ProductRail from '../components/ProductRail';
import { useStore } from '../store/useStore';
import { CUSTOMER_TESTIMONIALS } from '../data/demoCatalog';

export default function HomePage() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [showAllCatsMobile, setShowAllCatsMobile] = useState(false);

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const banners = useStore((s) => s.banners);
  const addToast = useStore((s) => s.addToast);

  const popularProducts = [...products]
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .slice(0, 10);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 10);
  const specialOffers = [...products]
    .filter((p) => (p.discount || 0) > 0)
    .sort((a, b) => (b.discount || 0) - (a.discount || 0))
    .slice(0, 10);

  const fruitsAndVegetables = products
    .filter((p) => p.categoryId === 'fruits' || p.categoryId === 'vegetables')
    .slice(0, 10);
  const groceryEssentials = products
    .filter((p) => p.categoryId === 'grocery-food-essentials')
    .slice(0, 10);
  const dairyAndBakery = products
    .filter((p) => p.categoryId === 'dairy-eggs' || p.categoryId === 'bakery-sweets')
    .slice(0, 10);
  const snacksAndBeverages = products
    .filter((p) => p.categoryId === 'snacks-beverages' || p.categoryId === 'ice-creams-frozen')
    .slice(0, 10);
  const beautyPersonalCare = products
    .filter((p) => p.categoryId === 'beauty-cosmetics' || p.categoryId === 'personal-care')
    .slice(0, 10);
  const householdProducts = products
    .filter(
      (p) =>
        p.categoryId === 'household-cleaning' ||
        p.categoryId === 'home-kitchen' ||
        p.id === 'av-elec-05'
    )
    .slice(0, 10);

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
      title: 'Fresh Fruits & Harvest Veggies',
      badge: 'MIN 15% OFF',
      subtitle: 'Farm apples, tomatoes & crisp greens',
      link: '/category/fruits',
      image: '/images/offer-fresh-produce.jpg',
      bg: 'from-emerald-700 to-emerald-900',
    },
    {
      title: 'Ice Creams & Chilled Drinks',
      badge: 'COOL DEALS',
      subtitle: 'Tubs, cones, colas, soda & ice mixers',
      link: '/category/ice-creams-frozen',
      image: '/images/beverages/cold-drinks-ice-mixer.jpg',
      bg: 'from-orange-500 to-amber-600',
    },
    {
      title: 'Puja, Kitchen & Phone Essentials',
      badge: 'EVERYDAY PICKS',
      subtitle: 'Puja kits, choppers & fast chargers',
      link: '/category/home-kitchen?sub=kitchen-tools',
      image: '/images/grocery/puja-essentials.jpg',
      bg: 'from-emerald-800 to-slate-900',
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
  const visibleMobileCategories = showAllCatsMobile ? categories : categories.slice(0, 8);

  return (
    <div className="bg-[#F1F4F2] pb-6">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 pt-2.5 sm:pt-3 space-y-3 sm:space-y-4">
        {/* 3. PROMOTIONAL BANNER (Header #1 & Search Bar #2 live cleanly in sticky Navbar) */}
        <HeroSection />

        {/* 4. SHOP BY CATEGORIES (2-column grid on mobile, responsive multi-column on tablet/desktop) */}
        <section
          id="categories"
          className="bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-3 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div>
              <h2 className="font-display font-bold text-base sm:text-xl text-slate-900">
                Shop by Categories
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500">
                All {categories.length} supermarket aisles • Puja, Kitchen Tools, Tech &amp; Fresh Food
              </p>
            </div>
            <Link to="/shop" className="text-xs font-bold text-emerald-700 hover:underline shrink-0">
              View All →
            </Link>
          </div>

          {/* Mobile 2-column grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:hidden">
            {visibleMobileCategories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                productCount={getCategoryCount(cat.id)}
              />
            ))}
          </div>
          {categories.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAllCatsMobile((v) => !v)}
              className="sm:hidden btn-outline w-full py-2 text-xs font-bold"
            >
              {showAllCatsMobile ? (
                <>
                  Show Fewer Categories <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  Show All {categories.length} Categories <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          )}

          {/* Tablet & Desktop responsive grid */}
          <div className="hidden sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                productCount={getCategoryCount(cat.id)}
              />
            ))}
          </div>
        </section>

        {/* 5. POPULAR PRODUCTS */}
        <ProductRail
          title="Popular Products"
          subtitle="Most ordered everyday groceries, fruits, tech & household favorites"
          viewAllLink="/shop?sort=popularity"
          products={popularProducts}
        />

        {/* 6. BEST SELLERS */}
        <ProductRail
          title="Best Sellers"
          subtitle="Customer-favorite value packs & top-rated supermarket staples"
          viewAllLink="/shop?sort=rating"
          products={bestSellers}
        />

        {/* 7. SPECIAL OFFERS */}
        <ProductRail
          title="Special Offers"
          subtitle="Genuine discounts & seasonal value deals across AVRION"
          accentBadge="SAVE MORE"
          viewAllLink="/shop?sort=price-asc"
          products={specialOffers}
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

        {/* Promotional Banners Strip */}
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
              <div className="relative z-10 p-4 sm:p-5 space-y-1">
                <span className="inline-block px-2 py-0.5 rounded bg-amber-400 text-emerald-950 text-[10px] font-extrabold uppercase tracking-wider">
                  {card.badge}
                </span>
                <h3 className="font-display font-extrabold text-base sm:text-lg leading-tight">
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

        {/* 8. FRUITS AND VEGETABLES */}
        <ProductRail
          title="Fruits and Vegetables"
          subtitle="Fresh apples, bananas, tomatoes, broccoli, potatoes & leafy greens"
          viewAllLink="/category/fruits"
          products={fruitsAndVegetables}
        />

        {/* 9. GROCERY ESSENTIALS (includes Rice, Atta, Dal, Oil, Spices & Puja Needs) */}
        <ProductRail
          title="Grocery Essentials"
          subtitle="Rice, atta, dals, cooking oil, spices, millets & daily Puja needs"
          viewAllLink="/category/grocery-food-essentials"
          products={groceryEssentials}
        />

        {/* 10. DAIRY AND BAKERY */}
        <ProductRail
          title="Dairy and Bakery"
          subtitle="A2 milk, curd, paneer, butter, eggs, fresh bread, cakes & sweets"
          viewAllLink="/category/dairy-eggs"
          products={dairyAndBakery}
        />

        {/* 11. SNACKS AND BEVERAGES (includes Cold Drinks & Ice, Tea, Coffee & Ice Creams) */}
        <ProductRail
          title="Snacks and Beverages"
          subtitle="Cold drinks, juices, coffee, chips, biscuits, namkeen & ice creams"
          viewAllLink="/category/snacks-beverages"
          products={snacksAndBeverages}
        />

        {/* 12. BEAUTY AND PERSONAL CARE */}
        <ProductRail
          title="Beauty and Personal Care"
          subtitle="Face wash, serums, cosmetics, shampoo, soaps & oral hygiene"
          viewAllLink="/category/beauty-cosmetics"
          products={beautyPersonalCare}
        />

        {/* 13. HOUSEHOLD PRODUCTS (includes Cleaning, Kitchen Tools & Accessories) */}
        <ProductRail
          title="Household Products"
          subtitle="Detergents, cleaners, kitchen choppers, cookware, tableware & home utilities"
          viewAllLink="/category/household-cleaning"
          products={householdProducts}
        />

        {/* Why Shop at AVRION */}
        <section className="bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-3.5 sm:p-6 space-y-3">
          <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
            Why Families Shop at AVRION SUPERMARKET
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {whyChooseUsItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-md border border-slate-200/80 bg-[#FAF8F2] p-3.5 space-y-1.5"
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 14. CUSTOMER REVIEWS + NEWSLETTER */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-8 bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-3.5 sm:p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
                Customer Reviews
              </h2>
              <span className="text-xs font-semibold text-emerald-700">Verified Shoppers</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {CUSTOMER_TESTIMONIALS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-md border border-slate-200 bg-[#FAF8F2] p-3.5 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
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

          <div className="lg:col-span-4 bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-md p-5 sm:p-6 text-white flex flex-col justify-between gap-4 shadow-sm">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded bg-amber-400 text-emerald-950 text-[10px] font-extrabold uppercase tracking-wider">
                Store Pickup Deals
              </span>
              <h2 className="font-display font-extrabold text-lg sm:text-xl">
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
