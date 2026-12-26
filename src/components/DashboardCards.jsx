import { Package, ShoppingBag, Users, IndianRupee } from 'lucide-react';
import { formatCurrency } from '../utils/format';

export default function DashboardCards({
  totalProducts = 0,
  totalOrders = 0,
  totalCustomers = 0,
  totalRevenue = 0,
}) {
  const cards = [
    {
      label: 'Total Sales Revenue',
      value: formatCurrency(totalRevenue),
      icon: IndianRupee,
      accent: 'text-emerald-700 bg-emerald-100 border-emerald-200',
    },
    {
      label: 'Total Orders',
      value: totalOrders,
      icon: ShoppingBag,
      accent: 'text-orange-600 bg-orange-100 border-orange-200',
    },
    {
      label: 'Active Products',
      value: totalProducts,
      icon: Package,
      accent: 'text-amber-700 bg-amber-100 border-amber-200',
    },
    {
      label: 'Registered Customers',
      value: totalCustomers,
      icon: Users,
      accent: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="market-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="font-display font-extrabold text-2xl text-slate-900 mt-1">
                {card.value}
              </p>
            </div>
            <div className={`p-3 rounded-2xl border ${card.accent}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
