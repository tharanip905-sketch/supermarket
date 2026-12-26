import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CategoryCard({ category, productCount = 0 }) {
  return (
    <Link
      to={`/category/${category.id}`}
      className="group flex flex-col justify-between h-full rounded-md bg-white border border-slate-200/80 overflow-hidden transition-all duration-150 hover:shadow-md hover:border-emerald-500/40"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FAF8F2]">
        <img
          src={category.image}
          alt={`${category.name} — ${category.description}`}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />
        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-white/95 text-[10px] font-bold text-emerald-800 shadow-sm">
          {productCount} items
        </span>
      </div>

      <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-display font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition">
            {category.name}
          </h3>
          <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-snug">
            {category.description}
          </p>
        </div>

        <span className="inline-flex items-center justify-between text-xs font-bold text-emerald-700 group-hover:text-emerald-800 pt-1 border-t border-slate-100">
          <span>Shop Now</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
        </span>
      </div>
    </Link>
  );
}
