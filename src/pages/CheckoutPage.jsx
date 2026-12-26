import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import CheckoutForm from '../components/CheckoutForm';
import { useStore } from '../store/useStore';

export default function CheckoutPage() {
  const cartItems = useStore((s) => s.cartItems);

  return (
    <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 py-4 sm:py-8 space-y-4 sm:space-y-6">
      <div className="bg-white border border-slate-200/80 shadow-sm rounded-md p-4 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Express Store Pickup Checkout
        </p>
        <h1 className="font-display font-extrabold text-xl sm:text-2xl text-emerald-950 mt-0.5">
          Complete Your Order
        </h1>
      </div>

      {!cartItems.length ? (
        <div className="bg-white border border-slate-200 shadow-card rounded-3xl p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-xl text-slate-900">
            Your shopping cart is empty
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Add groceries, fresh produce, or electronics to your cart before checking out.
          </p>
          <Link to="/shop" className="btn-primary inline-flex">
            Browse Products
          </Link>
        </div>
      ) : (
        <CheckoutForm />
      )}
    </div>
  );
}
