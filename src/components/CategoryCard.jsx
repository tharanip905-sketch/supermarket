import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CategoryCard({ category, productCount = 0 }) {
  return (
    <Link
      to={`/category/${category.id}`}
      className="group flex flex-col justify-between h-full rounded-md bg-white border border-slate-200/80 overflow-hidden transition-all duration-150 hover:shadow-md hover:border-emerald-500/40"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF8F2]">
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />
        <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-white/95 text-[10px] font-bold text-emerald-800 shadow-sm">
          {productCount}
        </span>
      </div>

      <div className="p-2.5 sm:p-3 space-y-1.5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-display font-bold text-xs sm:text-sm text-slate-900 group-hover:text-emerald-700 transition leading-snug line-clamp-2">
            {category.name}
          </h3>
        </div>

        <span className="inline-flex items-center justify-between text-[11px] font-bold text-emerald-700 group-hover:text-emerald-800 pt-1 border-t border-slate-100">
          <span>Shop</span>
          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
        </span>
      </div>
    </Link>
  );
}
