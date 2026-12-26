import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Grid } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function CategoryNavStrip() {
  const categories = useStore((s) => s.categories);
  const [hoveredCat, setHoveredCat] = useState(null);
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryCats = categories.slice(0, 10);
  const extraCats = categories.slice(10);

  return (
    <div className="bg-white border-t border-slate-100 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 relative">
        <nav
          aria-label="Category navigation"
          className="flex items-stretch justify-between gap-2 overflow-x-auto py-2.5 no-scrollbar"
        >
          {primaryCats.map((cat) => {
            const hasSubs = (cat.subcategories || []).length > 0;
            const isHovered = hoveredCat?.id === cat.id;

            return (
              <div
                key={cat.id}
                onMouseEnter={() => {
                  setMoreOpen(false);
                  setHoveredCat(cat);
                }}
                onMouseLeave={() => setHoveredCat(null)}
                className="shrink-0"
              >
                <Link
                  to={`/category/${cat.id}`}
                  className="group flex flex-col items-center gap-1 px-1.5 sm:px-2.5 py-1 rounded-md min-w-[68px] sm:min-w-[78px] text-center transition"
                >
                  <div
                    className={`w-11 h-11 sm:w-14 sm:h-14 rounded-xl overflow-hidden border bg-[#FAF8F2] transition ${
                      isHovered
                        ? 'border-emerald-600 shadow-sm scale-105'
                        : 'border-slate-200/80 group-hover:border-emerald-400'
                    }`}
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span
                    className={`inline-flex items-center gap-0.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition ${
                      isHovered ? 'text-emerald-700' : 'text-slate-800 group-hover:text-emerald-700'
                    }`}
                  >
                    <span>{cat.shortName || cat.name}</span>
                    {hasSubs && (
                      <ChevronDown
                        className={`w-3 h-3 transition-transform ${
                          isHovered ? 'rotate-180 text-emerald-700' : 'text-slate-500'
                        }`}
                      />
                    )}
                  </span>
                </Link>
              </div>
            );
          })}

          {/* More Departments trigger for remaining categories */}
          {extraCats.length > 0 && (
            <div
              onMouseEnter={() => {
                setHoveredCat(null);
                setMoreOpen(true);
              }}
              onMouseLeave={() => setMoreOpen(false)}
              className="shrink-0"
            >
              <Link
                to="/shop"
                className="group flex flex-col items-center gap-1 px-1.5 sm:px-2.5 py-1 rounded-md min-w-[68px] sm:min-w-[82px] text-center"
              >
                <div
                  className={`w-11 h-11 sm:w-14 sm:h-14 rounded-xl border flex items-center justify-center transition ${
                    moreOpen
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700 group-hover:bg-emerald-100'
                  }`}
                >
                  <Grid className="w-5 h-5" />
                </div>
                <span
                  className={`inline-flex items-center gap-0.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap ${
                    moreOpen ? 'text-emerald-700' : 'text-slate-800 group-hover:text-emerald-700'
                  }`}
                >
                  <span>More ({extraCats.length})</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform ${
                      moreOpen ? 'rotate-180 text-emerald-700' : 'text-slate-500'
                    }`}
                  />
                </span>
              </Link>
            </div>
          )}
        </nav>

        {/* Subcategory Mega-Menu Panel */}
        {hoveredCat && (hoveredCat.subcategories || []).length > 0 && (
          <div
            onMouseEnter={() => setHoveredCat(hoveredCat)}
            onMouseLeave={() => setHoveredCat(null)}
            className="hidden md:block absolute left-3 right-3 top-full z-50 pt-0.5"
          >
            <div className="bg-white border border-slate-200 shadow-xl rounded-b-lg p-5 grid grid-cols-12 gap-5 items-center">
              <div className="col-span-4 flex items-center gap-4 border-r border-slate-100 pr-4">
                <img
                  src={hoveredCat.image}
                  alt={hoveredCat.name}
                  className="w-20 h-20 rounded-lg object-cover shrink-0 border border-slate-200"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
                    Department
                  </p>
                  <Link
                    to={`/category/${hoveredCat.id}`}
                    onClick={() => setHoveredCat(null)}
                    className="font-display font-extrabold text-sm text-emerald-950 hover:text-emerald-700 block"
                  >
                    {hoveredCat.name}
                  </Link>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                    {hoveredCat.description}
                  </p>
                </div>
              </div>

              <div className="col-span-8 grid grid-cols-2 lg:grid-cols-3 gap-2">
                {hoveredCat.subcategories.map((sub) => (
                  <Link
                    key={sub.id}
                    to={`/category/${hoveredCat.id}?sub=${sub.id}`}
                    onClick={() => setHoveredCat(null)}
                    className="flex items-center gap-2.5 p-2 rounded-md hover:bg-emerald-50 transition group"
                  >
                    <img
                      src={sub.image || hoveredCat.image}
                      alt={sub.name}
                      className="w-9 h-9 rounded object-cover shrink-0 border border-slate-200"
                    />
                    <span className="text-xs font-semibold text-slate-700 group-hover:text-emerald-800 line-clamp-2">
                      {sub.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* More Departments Mega-Menu */}
        {moreOpen && extraCats.length > 0 && (
          <div
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
            className="hidden md:block absolute left-3 right-3 top-full z-50 pt-0.5"
          >
            <div className="bg-white border border-slate-200 shadow-xl rounded-b-lg p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  More AVRION Supermarket Departments
                </p>
                <Link
                  to="/shop"
                  onClick={() => setMoreOpen(false)}
                  className="text-xs font-bold text-emerald-700 hover:underline"
                >
                  Browse All {categories.length} Departments →
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {extraCats.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.id}`}
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-emerald-50 transition group"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-10 h-10 rounded object-cover shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 group-hover:text-emerald-800 truncate">
                        {cat.name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {(cat.subcategories || []).length} subcategories
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
