import { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import FilterSidebar from '../components/FilterSidebar';
import ProductGrid from '../components/ProductGrid';
import { useStore } from '../store/useStore';

const SORT_TABS = [
  { id: 'popularity', label: 'Popularity' },
  { id: 'price-asc', label: 'Price -- Low to High' },
  { id: 'price-desc', label: 'Price -- High to Low' },
  { id: 'rating', label: 'Customer Rating' },
  { id: 'newest', label: 'Newest First' },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialSort = searchParams.get('sort') || 'popularity';

  const [queryText, setQueryText] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [maxPrice, setMaxPrice] = useState(6000);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(initialSort);
  const [visibleCount, setVisibleCount] = useState(12);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const catalogLoading = useStore((s) => s.catalogLoading);

  useEffect(() => {
    setQueryText(searchParams.get('q') || '');
    if (searchParams.get('sort')) {
      setSortBy(searchParams.get('sort'));
    }
  }, [searchParams]);

  useEffect(() => {
    setVisibleCount(12);
  }, [queryText, selectedCategory, selectedSubcategory, selectedBrand, maxPrice, minRating, inStockOnly, sortBy]);

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);
  const subcategories = activeCategoryObj?.subcategories || [];

  const availableBrands = useMemo(() => {
    const base =
      selectedCategory === 'all'
        ? products
        : products.filter((p) => p.categoryId === selectedCategory);
    return Array.from(new Set(base.map((p) => p.brand).filter(Boolean))).sort();
  }, [products, selectedCategory]);

  const filteredProducts = useMemo(() => {
    const q = queryText.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (selectedSubcategory !== 'all' && p.subcategoryId !== selectedSubcategory) return false;
      if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;
      const salePrice = p.discountedPrice ?? p.price;
      if (salePrice > maxPrice) return false;
      if ((p.rating || 0) < minRating) return false;
      if (inStockOnly && (p.stock ?? 0) <= 0) return false;

      if (q) {
        const catName =
          categories.find((c) => c.id === p.categoryId)?.name?.toLowerCase() || '';
        const matches =
          p.name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.subcategoryId?.toLowerCase().includes(q) ||
          catName.includes(q);
        if (!matches) return false;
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
        case 'popularity':
        default:
          return (b.popularity || 0) - (a.popularity || 0);
      }
    });
  }, [
    products,
    categories,
    queryText,
    selectedCategory,
    selectedSubcategory,
    selectedBrand,
    maxPrice,
    minRating,
    inStockOnly,
    sortBy,
  ]);

  function handleSelectCategory(catId) {
    setSelectedCategory(catId);
    setSelectedSubcategory('all');
    setSelectedBrand('all');
  }

  function resetAll() {
    setQueryText('');
    setSelectedCategory('all');
    setSelectedSubcategory('all');
    setSelectedBrand('all');
    setMaxPrice(6000);
    setMinRating(0);
    setInStockOnly(false);
    setSortBy('popularity');
    setSearchParams({});
  }

  return (
    <div className="bg-[#F1F4F2] min-h-screen py-3">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="hidden lg:block lg:col-span-3">
            <FilterSidebar
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              subcategories={subcategories}
              selectedSubcategory={selectedSubcategory}
              onSelectSubcategory={setSelectedSubcategory}
              brands={availableBrands}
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

          <div className="lg:col-span-9 bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] rounded-md p-3.5 sm:p-5 space-y-4">
            {/* Mobile Filters Trigger Bar */}
            <div className="lg:hidden flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
              </button>
              <span className="text-xs text-slate-500">
                <strong className="text-slate-900">{filteredProducts.length}</strong> items
              </span>
            </div>
            {/* Breadcrumb + Search Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1">
                  <Link to="/" className="hover:text-emerald-700">Home</Link>
                  <span>/</span>
                  <span className="text-slate-700 font-medium">Marketplace</span>
                  {activeCategoryObj && (
                    <>
                      <span>/</span>
                      <span className="text-emerald-700 font-semibold">{activeCategoryObj.name}</span>
                    </>
                  )}
                </div>
                <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                  {activeCategoryObj ? activeCategoryObj.name : 'All Supermarket Products'}
                  <span className="text-xs font-normal text-slate-500 ml-2">
                    (Showing 1 – {Math.min(visibleCount, filteredProducts.length)} of {filteredProducts.length} products)
                  </span>
                </h1>
              </div>

              <div className="relative min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="Filter results by name, brand..."
                  className="market-input pl-9 py-2 text-xs"
                />
              </div>
            </div>

            {/* Flipkart-Style Horizontal Sort Bar */}
            <div className="flex items-center gap-5 overflow-x-auto border-b border-slate-200 no-scrollbar text-xs">
              <span className="font-bold text-slate-800 shrink-0 pb-2.5">Sort By</span>
              {SORT_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSortBy(tab.id)}
                  className={`pb-2.5 whitespace-nowrap border-b-2 transition ${
                    sortBy === tab.id
                      ? 'border-emerald-600 text-emerald-700 font-bold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <ProductGrid
              products={filteredProducts.slice(0, visibleCount)}
              loading={catalogLoading}
              onResetFilters={resetAll}
            />

            {!catalogLoading && filteredProducts.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-600">
                  Showing{' '}
                  <strong className="text-slate-900">
                    {Math.min(visibleCount, filteredProducts.length)}
                  </strong>{' '}
                  of <strong className="text-slate-900">{filteredProducts.length}</strong> products
                </p>
                {visibleCount < filteredProducts.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="btn-outline px-6 py-2 text-xs"
                  >
                    Load More Products ({filteredProducts.length - visibleCount} remaining)
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Slide-over Drawer */}
      {mobileFiltersOpen && (
        <div className="lg:hidden fixed inset-0 z-[75] flex">
          <div
            onClick={() => setMobileFiltersOpen(false)}
            className="flex-1 bg-slate-900/50"
          />
          <div className="w-[86%] max-w-sm bg-white h-full overflow-y-auto p-4 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-display font-bold text-sm text-slate-900">
                Filter Marketplace
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 rounded-md border border-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <FilterSidebar
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              subcategories={subcategories}
              selectedSubcategory={selectedSubcategory}
              onSelectSubcategory={setSelectedSubcategory}
              brands={availableBrands}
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
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-primary w-full py-2.5 text-xs sticky bottom-2"
            >
              Show {filteredProducts.length} Products
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
