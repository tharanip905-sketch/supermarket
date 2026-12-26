import Wishlist from '../components/Wishlist';

export default function WishlistPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-gradient-to-r from-emerald-50 via-white to-amber-50 border border-emerald-900/10 shadow-card rounded-3xl p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
          Saved Favorites
        </p>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-950 mt-1">
          Your Wishlist
        </h1>
      </div>

      <Wishlist />
    </div>
  );
}
