import {
  LayoutDashboard,
  Package,
  IndianRupee,
  FolderTree,
  ShoppingCart,
  TicketPercent,
  Image as ImageIcon,
  MessageSquareHeart,
  Users,
  ArrowLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products & Stock', icon: Package },
  { id: 'pricing', label: 'Price & CSV Manager', icon: IndianRupee },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'orders', label: 'Orders, Bills & Payments', icon: ShoppingCart },
  { id: 'feedback', label: 'Feedback & Ratings', icon: MessageSquareHeart },
  { id: 'coupons', label: 'Discounts & Coupons', icon: TicketPercent },
  { id: 'banners', label: 'Promo Banners', icon: ImageIcon },
  { id: 'customers', label: 'Customers', icon: Users },
];

export default function AdminSidebar({ activeTab, onChangeTab }) {
  return (
    <aside className="market-card rounded-3xl p-4 space-y-2 h-fit lg:sticky lg:top-24">
      <div className="px-3 py-2 border-b border-slate-200 mb-2">
        <p className="text-[10px] uppercase tracking-[0.2em] text-orange-600 font-bold">
          Admin Console
        </p>
        <p className="font-display font-bold text-sm text-emerald-950 mt-0.5">
          AVRION Store Operations
        </p>
      </div>

      <nav className="space-y-1">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-3 border-t border-slate-200">
        <Link
          to="/"
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-emerald-700 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
        </Link>
      </div>
    </aside>
  );
}
