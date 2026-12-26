import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck, Store } from 'lucide-react';
import { useStore } from '../store/useStore';
import { STORE_INFO } from '../utils/format';
import AvrionLogo from './AvrionLogo';

export default function Footer() {
  const categories = useStore((s) => s.categories);

  return (
    <footer className="bg-emerald-900 text-emerald-50">
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="space-y-4">
          <AvrionLogo dark />
          <p className="text-xs leading-relaxed text-emerald-100/80">
            Everything You Need, All in One Place—fresh produce, groceries, ice creams, beauty,
            stationery, electronics, fashion, and home essentials packed fresh for express store pickup.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-emerald-800 border border-emerald-600/50 text-emerald-100">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" /> Secure Checkout
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-emerald-800 border border-emerald-600/50 text-emerald-100">
              <Store className="w-3.5 h-3.5 text-amber-300" /> Express Store Pickup
            </span>
          </div>
        </div>

        {/* Popular Aisles */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-4">
            Popular Categories
          </h3>
          <ul className="space-y-2 text-xs text-emerald-100/80">
            {categories.slice(0, 7).map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/category/${cat.id}`}
                  className="hover:text-amber-300 transition"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Useful Links */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-4">
            Customer Care & Links
          </h3>
          <ul className="space-y-2 text-xs text-emerald-100/80">
            <li>
              <Link to="/shop" className="hover:text-amber-300 transition">
                Browse All Products
              </Link>
            </li>
            <li>
              <Link to="/track-order" className="hover:text-amber-300 transition">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:text-amber-300 transition">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-amber-300 transition">
                Customer Account
              </Link>
            </li>
            <li>
              <Link to="/checkout" className="hover:text-amber-300 transition">
                Checkout &amp; Store Pickup
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-amber-300 transition">
                Member Sign In
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-4">
            Store & Support
          </h3>
          <div className="space-y-2.5 text-xs text-emerald-100/90">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>{STORE_INFO.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{STORE_INFO.phone} ({STORE_INFO.hours})</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-amber-300 shrink-0" />
              <span>support@avrionsupermarket.com</span>
            </p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-800/80 border border-emerald-700 text-[11px] text-emerald-100">
            Sample catalog & demo inventory labeled clearly until live Firestore products are seeded.
          </div>
        </div>
      </div>

      <div className="border-t border-emerald-800 py-5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-emerald-200/75">
          <p>© {new Date().getFullYear()} AVRION SUPERMARKET. All rights reserved.</p>
          <p>Your Everyday Supermarket.</p>
        </div>
      </div>
    </footer>
  );
}
