import { useMemo, useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight, Tag, Sparkles, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/format';

export default function SearchBar({ className = '', onNavigate }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);

  useEffect(() => {
    function handleOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { products: [], categories: [], subcategories: [], brands: [] };

    const matchedProducts = products
      .filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.categoryId?.toLowerCase().includes(q) ||
          p.subcategoryId?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      )
      .slice(0, 6);

    const matchedCategories = categories
      .filter((c) => c.name?.toLowerCase().includes(q))
      .slice(0, 3);

    const matchedSubcategories = [];
    categories.forEach((c) => {
      (c.subcategories || []).forEach((sub) => {
        if (sub.name?.toLowerCase().includes(q)) {
          matchedSubcategories.push({ ...sub, categoryId: c.id, categoryName: c.shortName });
        }
      });
    });

    const brandSet = new Set();
    products.forEach((p) => {
      if (p.brand?.toLowerCase().includes(q)) brandSet.add(p.brand);
    });

    return {
      products: matchedProducts,
      categories: matchedCategories,
      subcategories: matchedSubcategories.slice(0, 3),
      brands: Array.from(brandSet).slice(0, 3),
    };
  }, [query, products, categories]);

  const hasResults =
    suggestions.products.length > 0 ||
    suggestions.categories.length > 0 ||
    suggestions.subcategories.length > 0 ||
    suggestions.brands.length > 0;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    onNavigate?.();
  }

  function goTo(path) {
    setOpen(false);
    navigate(path);
    onNavigate?.();
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="w-4 h-4 text-emerald-700 absolute left-3.5 pointer-events-none" />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search for Products, Brands and More across AVRION"
          aria-label="Search products, categories, or brands"
          className="w-full rounded-md bg-[#EEF5F1] border border-emerald-700/15 pl-10 pr-24 py-2 text-sm text-slate-800 placeholder-slate-500 outline-none transition focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-20 text-slate-400 hover:text-slate-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-1 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
        >
          Search
        </button>
      </form>

      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-white border border-slate-200 shadow-card-hover overflow-hidden z-50">
          {!hasResults ? (
            <div className="p-4 text-center text-xs text-slate-500">
              No instant matches for &ldquo;{query}&rdquo;. Press Enter to search full catalog.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {(suggestions.categories.length > 0 || suggestions.subcategories.length > 0) && (
                <div className="p-2.5">
                  <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-orange-600">
                    Categories &amp; Aisles
                  </p>
                  {suggestions.categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => goTo(`/category/${cat.id}`)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs text-slate-700 hover:bg-emerald-50 transition"
                    >
                      <span className="flex items-center gap-2 font-semibold">
                        <Tag className="w-3.5 h-3.5 text-emerald-600" />
                        {cat.name}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                  {suggestions.subcategories.map((sub) => (
                    <button
                      key={`${sub.categoryId}-${sub.id}`}
                      type="button"
                      onClick={() => goTo(`/category/${sub.categoryId}?sub=${sub.id}`)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs text-slate-700 hover:bg-emerald-50 transition"
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <Tag className="w-3.5 h-3.5 text-orange-500" />
                        {sub.name} <span className="text-slate-400">in {sub.categoryName}</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}

              {suggestions.brands.length > 0 && (
                <div className="p-2.5">
                  <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-orange-600">
                    Brands
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-2 pt-1">
                    {suggestions.brands.map((brand) => (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => goTo(`/shop?q=${encodeURIComponent(brand)}`)}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100 transition"
                      >
                        <Sparkles className="w-3 h-3 text-orange-500" />
                        {brand}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {suggestions.products.length > 0 && (
                <div className="p-2.5">
                  <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Products
                  </p>
                  {suggestions.products.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => goTo(`/product/${prod.id}`)}
                      className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left hover:bg-emerald-50/70 transition"
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-10 h-10 rounded-lg object-cover bg-[#FAF8F2] border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{prod.brand}</p>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 shrink-0">
                        {formatCurrency(prod.discountedPrice ?? prod.price)}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-2.5 px-4 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition text-center"
              >
                View all results for &ldquo;{query}&rdquo;
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
