import ProductCard from './ProductCard';

export default function ProductGrid({
  products = [],
  loading = false,
  emptyTitle = 'No products match your filters',
  emptyDescription = 'Try adjusting your search query, price range, or category filters.',
  onResetFilters,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-white border border-slate-200 overflow-hidden animate-pulse h-[360px]"
          >
            <div className="h-52 bg-slate-100" />
            <div className="p-4 space-y-3">
              <div className="h-3 w-20 rounded bg-slate-200" />
              <div className="h-4 w-3/4 rounded bg-slate-200" />
              <div className="h-8 w-full rounded bg-slate-100 mt-4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-12 text-center space-y-3">
        <p className="font-display text-lg font-bold text-slate-900">{emptyTitle}</p>
        <p className="text-sm text-slate-600 max-w-md mx-auto">{emptyDescription}</p>
        {onResetFilters && (
          <button type="button" onClick={onResetFilters} className="btn-outline mt-2 text-xs">
            Reset All Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
