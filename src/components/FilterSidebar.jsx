import { SlidersHorizontal, RotateCcw, Star } from 'lucide-react';
import { formatCurrency } from '../utils/format';

export default function FilterSidebar({
  categories = [],
  selectedCategory,
  onSelectCategory,
  subcategories = [],
  selectedSubcategory = 'all',
  onSelectSubcategory,
  brands = [],
  selectedBrand = 'all',
  onSelectBrand,
  maxPrice,
  priceLimit = 6000,
  onPriceChange,
  minRating,
  onRatingChange,
  inStockOnly,
  onInStockChange,
  onReset,
  hideCategoryFilter = false,
}) {
  return (
    <aside className="rounded-md bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.05)] p-4 space-y-4 h-fit sticky top-24">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h2 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
          Filters
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 hover:text-orange-600 inline-flex items-center gap-1 transition"
        >
          <RotateCcw className="w-3 h-3" /> Clear All
        </button>
      </div>

      {/* Category Filter */}
      {!hideCategoryFilter && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Category
          </p>
          <div className="space-y-1 lg:max-h-56 lg:overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                selectedCategory === 'all'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              All {categories.length} Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'text-slate-700 hover:bg-emerald-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subcategory Filter */}
      {subcategories.length > 0 && onSelectSubcategory && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Subcategory
          </p>
          <div className="space-y-1 lg:max-h-48 lg:overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => onSelectSubcategory('all')}
              className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                selectedSubcategory === 'all'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              All Subcategories
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectSubcategory(sub.id)}
                className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  selectedSubcategory === sub.id
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'text-slate-700 hover:bg-emerald-50'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Brand Filter */}
      {brands.length > 0 && onSelectBrand && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Brand
          </p>
          <select
            value={selectedBrand}
            onChange={(e) => onSelectBrand(e.target.value)}
            aria-label="Filter by brand"
            className="market-input py-2 text-xs"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Price Filter */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Max Price
          </p>
          <span className="text-xs font-bold text-emerald-700">
            {formatCurrency(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={100}
          max={priceLimit}
          step={50}
          value={maxPrice}
          onChange={(e) => onPriceChange(Number(e.target.value))}
          className="w-full accent-emerald-600 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>{formatCurrency(100)}</span>
          <span>{formatCurrency(priceLimit)}</span>
        </div>
      </div>

      {/* Rating Filter */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
          Minimum Rating
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {[0, 4, 4.5, 4.8].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onRatingChange(r)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition border ${
                minRating === r
                  ? 'bg-amber-100 border-amber-400 text-amber-900'
                  : 'bg-[#FAF8F2] border-slate-200 text-slate-700 hover:bg-amber-50'
              }`}
            >
              {r === 0 ? (
                'Any'
              ) : (
                <>
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {r}+
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Availability */}
      <div className="pt-3 border-t border-slate-100">
        <label className="flex items-center justify-between cursor-pointer text-xs font-medium text-slate-700">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockChange(e.target.checked)}
            className="w-4 h-4 accent-emerald-600 rounded"
          />
        </label>
      </div>
    </aside>
  );
}
