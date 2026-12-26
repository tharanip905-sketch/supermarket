import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Search } from 'lucide-react';
import FilterSidebar from '../components/FilterSidebar';
import ProductGrid from '../components/ProductGrid';
import { useStore } from '../store/useStore';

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

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const catalogLoading = useStore((s) => s.catalogLoading);

  useEffect(() => {
    setQueryText(searchParams.get('q') || '');
    if (searchParams.get('sort')) {
      setSortBy(searchParams.get('sort'));
    }
  }, [searchParams]);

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
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-gradient-to-r from-emerald-50 via-white to-[#FFFDF9] border border-emerald-900/10 shadow-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            All-in-One Supermarket Catalog
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-950 mt-1">
            Shop All Products
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Showing <strong className="text-slate-900">{filteredProducts.length}</strong> of{' '}
            {products.length} products across {categories.length} departments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Filter by name, brand..."
              className="market-input pl-9 py-2 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-emerald-700" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="market-input py-2 text-xs w-44"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-3">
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
