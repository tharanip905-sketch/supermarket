import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpDown, Search } from 'lucide-react';
import FilterSidebar from '../components/FilterSidebar';
import ProductGrid from '../components/ProductGrid';
import { useStore } from '../store/useStore';
import { CATEGORY_ROUTE_ALIASES } from '../data/categoriesData';

export default function CategoryPage() {
  const { categoryId: rawCategoryId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const alias = CATEGORY_ROUTE_ALIASES[rawCategoryId];
  const categoryId = alias ? alias.categoryId : rawCategoryId;

  const [queryText, setQueryText] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState(
    searchParams.get('sub') || alias?.subcategoryId || 'all'
  );
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [maxPrice, setMaxPrice] = useState(6000);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('popularity');

  const categories = useStore((s) => s.categories);
  const products = useStore((s) => s.products);
  const catalogLoading = useStore((s) => s.catalogLoading);

  const category = categories.find((c) => c.id === categoryId);
  const subcategories = category?.subcategories || [];

  useEffect(() => {
    setSelectedSubcategory(searchParams.get('sub') || alias?.subcategoryId || 'all');
    setSelectedBrand('all');
    setQueryText('');
  }, [rawCategoryId, searchParams, alias?.subcategoryId]);

  const categoryBrands = useMemo(() => {
    return Array.from(
      new Set(
        products
          .filter((p) => p.categoryId === categoryId)
          .map((p) => p.brand)
          .filter(Boolean)
      )
    ).sort();
  }, [products, categoryId]);

  const filteredProducts = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const list = products.filter((p) => {
      if (p.categoryId !== categoryId) return false;
      if (selectedSubcategory !== 'all' && p.subcategoryId !== selectedSubcategory) return false;
      if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;
      const salePrice = p.discountedPrice ?? p.price;
      if (salePrice > maxPrice) return false;
      if ((p.rating || 0) < minRating) return false;
      if (inStockOnly && (p.stock ?? 0) <= 0) return false;
      if (
        q &&
        !p.name?.toLowerCase().includes(q) &&
        !p.brand?.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const priceA = a.discountedPrice ?? a.price;
      const priceB = b.discountedPrice ?? b.price;
      switch (sortBy) {
        case 'price-asc':
          return priceA - priceB;
        case 'price-desc':
          return priceB - priceA;
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'newest':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        default:
          return (b.popularity || 0) - (a.popularity || 0);
      }
    });
  }, [
    products,
    categoryId,
    selectedSubcategory,
    selectedBrand,
    queryText,
    maxPrice,
    minRating,
    inStockOnly,
    sortBy,
  ]);

  function resetAll() {
    setQueryText('');
    setSelectedSubcategory('all');
    setSelectedBrand('all');
    setMaxPrice(6000);
    setMinRating(0);
    setInStockOnly(false);
    setSortBy('popularity');
    setSearchParams({});
  }

  if (!category) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-slate-900">Category Not Found</h1>
        <p className="text-sm text-slate-600">
          This aisle may have moved. Browse all {categories.length} categories in our full shop.
        </p>
        <Link to="/shop" className="btn-primary inline-flex">
          Browse All Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Category Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-50 via-[#FFFDF9] to-amber-50 border border-emerald-900/10 shadow-card overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center">
          <div className="md:col-span-8 p-6 sm:p-8 space-y-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Categories
            </Link>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-emerald-950">
              {category.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              {category.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="Search in aisle..."
                  className="market-input pl-9 py-2 text-xs w-48"
                />
              </div>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-emerald-700" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort category products"
                  className="market-input py-2 text-xs w-44"
                >
                  <option value="popularity">Sort: Popularity</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>
          </div>

          <div className="md:col-span-4 h-44 md:h-56 overflow-hidden">
            <img
              src={category.image}
              alt={category.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Subcategory Visual Cards */}
      {subcategories.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Shop by Subcategory
            </p>
            {selectedSubcategory !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedSubcategory('all')}
                className="text-xs font-semibold text-orange-600 hover:underline"
              >
                Show All Subcategories
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {subcategories.map((sub) => {
              const active = selectedSubcategory === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubcategory(active ? 'all' : sub.id)}
                  className={`rounded-2xl p-2.5 text-left border transition flex items-center gap-3 ${
                    active
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-emerald-400'
                  }`}
                >
                  <img
                    src={sub.image || category.image}
                    alt={sub.name}
                    loading="lazy"
                    className="w-11 h-11 rounded-xl object-cover shrink-0 bg-[#FAF8F2]"
                  />
                  <span className="text-xs font-bold line-clamp-2">{sub.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Pills Quick Switch */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/category/${cat.id}`}
            className={`px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap border transition font-semibold ${
              cat.id === categoryId
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-emerald-50'
            }`}
          >
            {cat.shortName || cat.name}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-3">
          <FilterSidebar
            hideCategoryFilter
            subcategories={subcategories}
            selectedSubcategory={selectedSubcategory}
            onSelectSubcategory={setSelectedSubcategory}
            brands={categoryBrands}
            selectedBrand={selectedBrand}
            onSelectBrand={setSelectedBrand}
            maxPrice={maxPrice}
            onPriceChange={setMaxPrice}
            minRating={minRating}
            onRatingChange={setMinRating}
            inStockOnly={inStockOnly}
            onInStockChange={setInStockOnly}
            onReset={resetAll}
          />
        </div>

        <div className="lg:col-span-9">
          <ProductGrid
            products={filteredProducts}
            loading={catalogLoading}
            onResetFilters={resetAll}
          />
        </div>
      </div>
    </div>
  );
}
