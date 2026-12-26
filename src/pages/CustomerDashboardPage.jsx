import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut, sendEmailVerification, updateProfile } from 'firebase/auth';
import {
  User,
  MapPin,
  Package,
  Heart,
  Clock,
  Bell,
  LogOut,
  Plus,
  Trash2,
  MailCheck,
  ShieldAlert,
} from 'lucide-react';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { useStore } from '../store/useStore';
import {
  fetchUserOrders,
  fetchUserWorkspaceData,
  markNotificationRead,
  saveUserProfile,
} from '../services/storeService';
import Wishlist from '../components/Wishlist';
import ProductGrid from '../components/ProductGrid';
import InvoiceModal from '../components/InvoiceModal';
import { ORDER_STATUS_LABELS, formatCurrency, formatDate } from '../utils/format';

export default function CustomerDashboardPage() {
  const navigate = useNavigate();
  const user = useStore((s) => s.user);
  const userProfile = useStore((s) => s.userProfile);
  const products = useStore((s) => s.products);
  const recentlyViewedIds = useStore((s) => s.recentlyViewedIds);
  const setAuthState = useStore((s) => s.setAuthState);
  const isAdmin = useStore((s) => s.isAdmin);
  const setUnreadNotifications = useStore((s) => s.setUnreadNotifications);
  const addToast = useStore((s) => s.addToast);

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const [displayName, setDisplayName] = useState(
    userProfile?.displayName || user?.displayName || ''
  );
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPin, setAddrPin] = useState('');

  useEffect(() => {
    if (!user?.uid || !isFirebaseConfigured) return;
    setDisplayName(userProfile?.displayName || user.displayName || '');
    setPhone(userProfile?.phone || '');

    setLoadingOrders(true);
    Promise.all([
      fetchUserOrders(user.uid).catch(() => []),
      fetchUserWorkspaceData(user.uid).catch(() => ({ notifications: [] })),
    ])
      .then(([ordList, ws]) => {
        setOrders(ordList);
        const notifs = ws.notifications || [];
        setNotifications(notifs);
        setUnreadNotifications(notifs.filter((n) => !n.read).length);
      })
      .finally(() => setLoadingOrders(false));
  }, [user?.uid, user?.displayName, userProfile?.displayName, userProfile?.phone, setUnreadNotifications]);

  const recentProducts = recentlyViewedIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!user?.uid) return;
    setSavingProfile(true);
    try {
      await updateProfile(auth.currentUser, { displayName: displayName.trim() });
      await saveUserProfile(user.uid, {
        displayName: displayName.trim(),
        phone: phone.trim(),
      });
      setAuthState({
        user,
        userProfile: { ...userProfile, displayName: displayName.trim(), phone: phone.trim() },
        isAdmin,
        authLoading: false,
      });
      addToast({ type: 'success', title: 'Profile Updated', message: 'Changes saved.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Update Failed', message: err?.message });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAddAddress(e) {
    e.preventDefault();
    if (!user?.uid || !addrLine.trim() || !addrCity.trim() || !addrPin.trim()) return;
    const nextAddresses = [
      ...(userProfile?.addresses || []),
      {
        label: addrLabel.trim() || 'Home',
        line: addrLine.trim(),
        city: addrCity.trim(),
        pincode: addrPin.trim(),
      },
    ];
    try {
      await saveUserProfile(user.uid, { addresses: nextAddresses });
      setAuthState({
        user,
        userProfile: { ...userProfile, addresses: nextAddresses },
        isAdmin,
        authLoading: false,
      });
      setAddrLine('');
      setAddrCity('');
      setAddrPin('');
      addToast({ type: 'success', title: 'Address Saved', message: 'Added to address book.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: err?.message });
    }
  }

  async function handleRemoveAddress(index) {
    if (!user?.uid) return;
    const nextAddresses = (userProfile?.addresses || []).filter((_, i) => i !== index);
    await saveUserProfile(user.uid, { addresses: nextAddresses });
    setAuthState({
      user,
      userProfile: { ...userProfile, addresses: nextAddresses },
      isAdmin,
      authLoading: false,
    });
  }

  async function handleResendVerification() {
    if (!auth?.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      addToast({
        type: 'success',
        title: 'Verification Sent',
        message: 'Check your inbox to verify your email address.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: err?.message });
    }
  }

  async function handleMarkRead(notifId) {
    await markNotificationRead(notifId);
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === notifId ? { ...n, read: true } : n));
      setUnreadNotifications(next.filter((n) => !n.read).length);
      return next;
    });
  }

  async function handleLogout() {
    if (auth) {
      await signOut(auth);
      navigate('/');
    }
  }

  const tabs = [
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'recent', label: 'Recently Viewed', icon: Clock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-50 via-white to-amber-50 border border-emerald-900/10 shadow-card rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Customer Account
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-950">
            Hello, {userProfile?.displayName || user?.displayName || 'Member'}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span>{user?.email}</span>
            {user?.emailVerified ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <MailCheck className="w-3.5 h-3.5" /> Email Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResendVerification}
                className="inline-flex items-center gap-1 text-orange-600 font-semibold hover:underline"
              >
                <ShieldAlert className="w-3.5 h-3.5" /> Verify Email
              </button>
            )}
          </div>
        </div>

        <button type="button" onClick={handleLogout} className="btn-outline text-xs text-rose-600 border-rose-200 hover:bg-rose-50">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                tab === t.id
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-emerald-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {loadingOrders ? (
            <div className="market-card p-8 text-center text-sm text-slate-500">
              Loading your orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="market-card rounded-3xl p-12 text-center space-y-3">
              <Package className="w-10 h-10 text-emerald-600 mx-auto" />
              <p className="font-display font-bold text-base text-slate-900">
                No orders yet
              </p>
              <p className="text-xs text-slate-500">
                Store pickup orders placed with Pay Online or Cash at Store will appear here with live status and bills.
              </p>
              <Link to="/shop" className="btn-primary text-xs inline-flex">
                Start Shopping
              </Link>
            </div>
          ) : (
            <>
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="market-card p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{order.id}</p>
                      {order.billNumber && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FAF8F2] border border-slate-200 text-slate-600">
                          {order.billNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {formatDate(order.createdAt)} • {order.items?.length || 0} items •{' '}
                      {order.paymentMethod === 'cash_at_store' ? 'Cash at Store' : 'Pay Online'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-800">
                      {ORDER_STATUS_LABELS[order.status] || order.status}
                    </span>
                    <span className="text-sm font-extrabold text-emerald-900">
                      {formatCurrency(order.totalAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(order)}
                      className="btn-outline py-2 px-3 text-xs"
                    >
                      View Bill
                    </button>
                    <Link
                      to={`/track-order/${order.id}`}
                      className="btn-primary py-2 px-3.5 text-xs"
                    >
                      {order.status === 'completed' ? 'Track / Rate' : 'Track Order'}
                    </Link>
                  </div>
                </div>
              ))}
              <InvoiceModal
                order={invoiceOrder}
                open={Boolean(invoiceOrder)}
                onClose={() => setInvoiceOrder(null)}
              />
            </>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="market-card rounded-3xl p-6 max-w-xl space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-slate-900">Edit Profile</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="market-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="market-input"
            />
          </div>
          <button type="submit" disabled={savingProfile} className="btn-primary text-xs">
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddAddress}
            className="lg:col-span-5 market-card rounded-3xl p-6 space-y-4 h-fit"
          >
            <h2 className="font-display font-bold text-base text-slate-900">
              Add New Address
            </h2>
            <input
              type="text"
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
              placeholder="Label (Home, Work)"
              className="market-input"
            />
            <input
              type="text"
              required
              value={addrLine}
              onChange={(e) => setAddrLine(e.target.value)}
              placeholder="Street, Apartment, Area"
              className="market-input"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                placeholder="City"
                className="market-input"
              />
              <input
                type="text"
                required
                value={addrPin}
                onChange={(e) => setAddrPin(e.target.value)}
                placeholder="PIN Code"
                className="market-input"
              />
            </div>
            <button type="submit" className="btn-primary w-full text-xs">
              <Plus className="w-4 h-4" /> Save Address
            </button>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(userProfile?.addresses || []).length === 0 ? (
              <div className="sm:col-span-2 market-card rounded-3xl p-8 text-center text-xs text-slate-500">
                No saved addresses yet.
              </div>
            ) : (
              userProfile.addresses.map((addr, idx) => (
                <div
                  key={idx}
                  className="market-card p-5 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
                      {addr.label}
                    </span>
                    <p className="text-slate-900 font-semibold pt-1">{addr.line}</p>
                    <p className="text-slate-500">
                      {addr.city} - {addr.pincode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveAddress(idx)}
                    className="p-2 text-slate-400 hover:text-rose-600"
                    aria-label="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'wishlist' && <Wishlist compact />}

      {tab === 'recent' && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-lg text-slate-900">
            Recently Viewed Products
          </h2>
          <ProductGrid
            products={recentProducts}
            emptyTitle="No recently viewed items"
            emptyDescription="Products you inspect will appear here for quick access."
          />
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="market-card rounded-3xl p-10 text-center text-xs text-slate-500">
              No order notifications yet.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`market-card p-4 flex items-center justify-between gap-4 ${
                  !n.read ? 'border-emerald-400 bg-emerald-50/40' : ''
                }`}
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-600">{n.message}</p>
                  <p className="text-[11px] text-slate-400">{formatDate(n.createdAt)}</p>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(n.id)}
                    className="btn-outline py-1.5 px-3 text-xs shrink-0"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
