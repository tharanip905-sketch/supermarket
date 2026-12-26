import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CategoryCard({ category, productCount = 0 }) {
  return (
    <Link
      to={`/category/${category.id}`}
      className="group flex flex-col justify-between h-full rounded-2xl bg-white border border-emerald-900/10 shadow-card overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover hover:border-emerald-500/40"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FAF8F2]">
        <img
          src={category.image}
          alt={`${category.name} — ${category.description}`}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />
        <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[11px] font-bold text-emerald-800 shadow-sm">
          {productCount} items
        </span>
      </div>

      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900 group-hover:text-emerald-700 transition">
            {category.name}
          </h3>
          <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
            {category.description}
          </p>
        </div>

        <span className="inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition">
          Explore Products <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
        </span>
      </div>
    </Link>
  );
}
