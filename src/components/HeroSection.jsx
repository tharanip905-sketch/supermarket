import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShoppingBag, ShieldCheck, Truck, Star } from 'lucide-react';
import ProduceBackdrop from './ProduceBackdrop';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-emerald-100/80 via-[#EFFAF3] to-[#FAF8F2] border-b border-emerald-900/10 pt-10 pb-14 lg:pt-16 lg:pb-20">
      <ProduceBackdrop variant="green" />

      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
        {/* Left Copy */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white border border-emerald-200 shadow-sm px-4 py-1.5 text-xs font-semibold text-emerald-800">
            <Leaf className="w-3.5 h-3.5 text-emerald-600" />
            <span>AVRION SUPERMARKET • Everything You Need, All in One Place.</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl xl:text-[3.4rem] tracking-tight leading-[1.1] text-emerald-950">
            Fresh Choices.{' '}
            <span className="text-emerald-600 block sm:inline">Better Living.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-700 max-w-xl leading-relaxed">
            Everything you need, all in one place—delivered to your doorstep. Shop farm-fresh fruits,
            vegetables, groceries, ice creams, beauty, stationery, electronics, fashion, and home essentials.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link to="/shop" className="btn-primary px-7 py-3.5 text-sm tracking-wide uppercase">
              <ShoppingBag className="w-4 h-4" /> SHOP NOW
            </Link>
            <a
              href="#categories"
              className="btn-outline px-7 py-3.5 text-sm tracking-wide uppercase"
            >
              EXPLORE PRODUCTS <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 max-w-lg">
            <div className="bg-white rounded-2xl border border-emerald-900/10 shadow-sm p-3.5">
              <p className="text-lg font-extrabold text-emerald-700">23 Aisles</p>
              <p className="text-[11px] font-medium text-slate-600">All-in-one store</p>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-900/10 shadow-sm p-3.5">
              <p className="text-lg font-extrabold text-orange-500 flex items-center gap-1">
                4.9 <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              </p>
              <p className="text-[11px] font-medium text-slate-600">Happy families</p>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-900/10 shadow-sm p-3.5">
              <p className="text-lg font-extrabold text-emerald-900">90 Min</p>
              <p className="text-[11px] font-medium text-slate-600">Doorstep delivery</p>
            </div>
          </div>
        </div>

        {/* Right Large Supermarket Shopping Image */}
        <div className="lg:col-span-6 relative">
          <div className="relative rounded-3xl overflow-hidden bg-white border-4 border-white shadow-card-hover aspect-[4/3] sm:aspect-[16/12]">
            <img
              src="/images/supermart-hero.jpg"
              alt="Fresh fruits, vegetables, and groceries in an AVRION supermarket basket"
              className="w-full h-full object-cover"
            />

            <div className="absolute top-4 left-4 rounded-full bg-orange-500 text-white px-3.5 py-1.5 text-xs font-bold shadow-md">
              Today&apos;s Fresh Harvest
            </div>

            <div className="hidden sm:grid grid-cols-2 gap-3 absolute bottom-4 left-4 right-4">
              <div className="bg-white/95 rounded-2xl p-3 shadow-md border border-emerald-100 flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">Free Delivery</p>
                  <p className="text-[11px] text-slate-600 truncate">Orders ₹999+</p>
                </div>
              </div>
              <div className="bg-white/95 rounded-2xl p-3 shadow-md border border-amber-100 flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-100 text-orange-600 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">100% Fresh Guarantee</p>
                  <p className="text-[11px] text-slate-600 truncate">Razorpay &amp; COD</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
