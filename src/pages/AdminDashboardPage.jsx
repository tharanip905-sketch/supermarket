import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Edit3,
  FileCheck2,
  FileSpreadsheet,
  IndianRupee,
  MessageSquareHeart,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Star,
  Store,
  Trash2,
  Upload,
} from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import DashboardCards from '../components/DashboardCards';
import InvoiceModal from '../components/InvoiceModal';
import {
  bulkUpdateProductPricesAdmin,
  deleteBannerAdmin,
  deleteCategoryAdmin,
  deleteCouponAdmin,
  deleteProductAdmin,
  fetchAdminOverviewData,
  seedDemoCatalogToFirestore,
  updateOrderFieldsAdmin,
  updateOrderStatusAdmin,
  uploadAssetToStorage,
  upsertBannerAdmin,
  upsertCategoryAdmin,
  upsertCouponAdmin,
  upsertProductAdmin,
} from '../services/storeService';
import { useStore } from '../store/useStore';
import {
  ORDER_STATUS_LABELS,
  calcDiscountPercent,
  formatCurrency,
  formatDate,
  slugify,
} from '../utils/format';
import { ALL_CATEGORIES } from '../data/categoriesData';
import { createPlaceholderImage } from '../data/productImages';

const ORDER_STATUSES = [
  'new_order',
  'accepted',
  'preparing',
  'ready_for_pickup',
  'completed',
  'cancelled',
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [data, setData] = useState({
    products: [],
    categories: [],
    orders: [],
    customers: [],
    coupons: [],
    banners: [],
    feedback: [],
  });

  const addToast = useStore((s) => s.addToast);

  const [editingProductId, setEditingProductId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    brand: '',
    categoryId: 'fruits',
    subcategoryId: 'apples-pears',
    price: '',
    discountedPrice: '',
    stock: '25',
    weight: '',
    unit: '',
    description: '',
    image: '',
    available: true,
    isFeatured: false,
    isTrending: false,
    isBestSeller: false,
    isNewArrival: true,
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  // Bulk & CSV Price Management State
  const [priceCategoryFilter, setPriceCategoryFilter] = useState('all');
  const [bulkEdits, setBulkEdits] = useState({});
  const [bulkPercentDelta, setBulkPercentDelta] = useState('0');
  const [csvPreviewRows, setCsvPreviewRows] = useState([]);
  const [csvError, setCsvError] = useState('');
  const [savingPrices, setSavingPrices] = useState(false);

  const [catForm, setCatForm] = useState({ id: '', name: '', description: '' });

  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percent',
    value: '10',
    minOrder: '500',
    label: '',
    active: true,
  });

  const [bannerForm, setBannerForm] = useState({
    id: null,
    badge: 'SPECIAL OFFER',
    title: '',
    subtitle: '',
    ctaText: 'Shop Now',
    ctaLink: '/shop',
    theme: 'emerald',
    active: true,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminOverviewData();
      setData(res);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Admin Fetch Failed',
        message: err?.message || 'Check Firestore rules and admin permissions.',
      });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableCategories = data.categories.length ? data.categories : ALL_CATEGORIES;
  const selectedCatObj =
    availableCategories.find((c) => c.id === prodForm.categoryId) ||
    ALL_CATEGORIES.find((c) => c.id === prodForm.categoryId);
  const availableSubcategories = selectedCatObj?.subcategories || [];

  const totalRevenue = useMemo(
    () =>
      data.orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
    [data.orders]
  );

  const salesByCategory = useMemo(() => {
    const map = new Map();
    data.orders.forEach((order) => {
      if (order.status === 'cancelled') return;
      (order.items || []).forEach((item) => {
        const key = item.categoryId || 'general';
        map.set(key, (map.get(key) || 0) + Number(item.unitPrice || item.price || 0) * (item.quantity || 1));
      });
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [data.orders]);

  async function handleSeedCatalog() {
    try {
      await seedDemoCatalogToFirestore();
      addToast({
        type: 'success',
        title: 'Catalog Seeded',
        message: 'All 23 categories, products, coupons, and banners saved to Firestore.',
      });
      await loadData();
    } catch (err) {
      addToast({ type: 'error', title: 'Seed Failed', message: err?.message });
    }
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await uploadAssetToStorage(file, 'products');
      setProdForm((prev) => ({ ...prev, image: url }));
      addToast({ type: 'success', title: 'Image Uploaded', message: 'Asset stored in Firebase Storage.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Upload Failed', message: err?.message });
    } finally {
      setUploadingImage(false);
    }
  }

  function handleCategoryChangeInForm(nextCatId) {
    const found =
      availableCategories.find((c) => c.id === nextCatId) ||
      ALL_CATEGORIES.find((c) => c.id === nextCatId);
    const firstSub = found?.subcategories?.[0]?.id || '';
    setProdForm((prev) => ({
      ...prev,
      categoryId: nextCatId,
      subcategoryId: firstSub,
    }));
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    const price = Number(prodForm.price);
    const discountedPrice = Number(prodForm.discountedPrice || prodForm.price);
    const stock = Number(prodForm.stock || 0);
    if (!prodForm.name.trim() || Number.isNaN(price) || price <= 0) {
      addToast({ type: 'error', title: 'Invalid Product', message: 'Enter valid name and MRP.' });
      return;
    }
    if (discountedPrice <= 0 || discountedPrice > price) {
      addToast({
        type: 'error',
        title: 'Invalid Selling Price',
        message: 'Selling price must be positive and cannot exceed MRP.',
      });
      return;
    }

    const image = prodForm.image.trim() || createPlaceholderImage(prodForm.name);
    const discount = calcDiscountPercent(price, discountedPrice);

    try {
      await upsertProductAdmin(editingProductId, {
        name: prodForm.name.trim(),
        brand: prodForm.brand.trim() || 'AVRION',
        categoryId: prodForm.categoryId,
        subcategoryId: prodForm.subcategoryId || '',
        price,
        discountedPrice,
        discount,
        stock,
        weight: prodForm.weight.trim(),
        unit: prodForm.unit.trim() || prodForm.weight.trim(),
        description: prodForm.description.trim(),
        image,
        gallery: [image],
        available: prodForm.available && stock > 0,
        isFeatured: prodForm.isFeatured,
        isTrending: prodForm.isTrending,
        isBestSeller: prodForm.isBestSeller,
        isNewArrival: prodForm.isNewArrival,
        isDemo: false,
      });
      setEditingProductId(null);
      setProdForm({
        name: '',
        brand: '',
        categoryId: 'fruits',
        subcategoryId: 'apples-pears',
        price: '',
        discountedPrice: '',
        stock: '25',
        weight: '',
        unit: '',
        description: '',
        image: '',
        available: true,
        isFeatured: false,
        isTrending: false,
        isBestSeller: false,
        isNewArrival: true,
      });
      addToast({ type: 'success', title: 'Product Saved', message: 'Catalog updated.' });
      await loadData();
    } catch (err) {
      addToast({ type: 'error', title: 'Save Failed', message: err?.message });
    }
  }

  function startEditProduct(p) {
    setEditingProductId(p.id);
    setProdForm({
      name: p.name || '',
      brand: p.brand || '',
      categoryId: p.categoryId || 'fruits',
      subcategoryId: p.subcategoryId || '',
      price: String(p.price || ''),
      discountedPrice: String(p.discountedPrice || p.price || ''),
      stock: String(p.stock ?? 0),
      weight: p.weight || '',
      unit: p.unit || '',
      description: p.description || '',
      image: p.image || '',
      available: p.available !== false,
      isFeatured: Boolean(p.isFeatured),
      isTrending: Boolean(p.isTrending),
      isBestSeller: Boolean(p.isBestSeller),
      isNewArrival: Boolean(p.isNewArrival),
    });
    setActiveTab('products');
  }

  function handleBulkFieldChange(productId, field, value) {
    setBulkEdits((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || {}),
        [field]: value,
      },
    }));
  }

  async function handleSaveBulkEdits() {
    const entries = Object.entries(bulkEdits);
    if (!entries.length) {
      addToast({ type: 'info', title: 'No changes', message: 'Edit any MRP, selling price, or weight first.' });
      return;
    }

    const updates = [];
    for (const [id, patch] of entries) {
      const orig = data.products.find((p) => p.id === id);
      if (!orig) continue;
      const nextMrp = Number(patch.price ?? orig.price);
      const nextSp = Number(patch.discountedPrice ?? orig.discountedPrice ?? nextMrp);
      if (Number.isNaN(nextMrp) || nextMrp <= 0 || Number.isNaN(nextSp) || nextSp <= 0 || nextSp > nextMrp) {
        addToast({
          type: 'error',
          title: `Invalid price for ${orig.name}`,
          message: 'Selling price must be positive and <= MRP.',
        });
        return;
      }
      updates.push({
        id,
        price: nextMrp,
        discountedPrice: nextSp,
        weight: patch.weight ?? orig.weight ?? '',
        priceStatus: 'verified',
      });
    }

    setSavingPrices(true);
    try {
      const count = await bulkUpdateProductPricesAdmin(updates);
      setBulkEdits({});
      addToast({ type: 'success', title: 'Bulk Prices Saved', message: `Updated ${count} products in Firestore.` });
      await loadData();
    } catch (err) {
      addToast({ type: 'error', title: 'Bulk Update Failed', message: err?.message });
    } finally {
      setSavingPrices(false);
    }
  }

  function applyPercentToFilteredRows() {
    const pct = Number(bulkPercentDelta);
    if (Number.isNaN(pct) || pct === 0) return;
    const filtered = data.products.filter(
      (p) => priceCategoryFilter === 'all' || p.categoryId === priceCategoryFilter
    );
    const next = { ...bulkEdits };
    for (const p of filtered) {
      const baseSp = Number(next[p.id]?.discountedPrice ?? p.discountedPrice ?? p.price);
      const mrp = Number(next[p.id]?.price ?? p.price);
      const adjusted = Math.min(mrp, Math.max(1, Math.round(baseSp * (1 + pct / 100))));
      next[p.id] = { ...(next[p.id] || {}), discountedPrice: String(adjusted) };
    }
    setBulkEdits(next);
    addToast({ type: 'info', title: 'Preview Updated', message: `Adjusted ${filtered.length} rows. Click Save Bulk Changes to commit.` });
  }

  function handleExportPricingCsv() {
    const headers = ['id', 'name', 'categoryId', 'weight', 'mrp', 'sellingPrice', 'stock'];
    const rows = data.products.map((p) =>
      [
        p.id,
        `"${String(p.name || '').replace(/"/g, '""')}"`,
        p.categoryId || '',
        `"${String(p.weight || p.unit || '').replace(/"/g, '""')}"`,
        p.price || 0,
        p.discountedPrice ?? p.price ?? 0,
        p.stock ?? 0,
      ].join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'avrion-product-prices.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function parseCsvLine(line) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function handleCsvFileUpload(e) {
    setCsvError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const lines = String(reader.result || '')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length < 2) {
          setCsvError('CSV must include header row and at least one product row.');
          return;
        }
        const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
        const idIdx = headers.indexOf('id');
        const mrpIdx = headers.indexOf('mrp');
        const spIdx = headers.indexOf('sellingprice');
        const weightIdx = headers.indexOf('weight');
        const stockIdx = headers.indexOf('stock');

        if (idIdx === -1 || mrpIdx === -1 || spIdx === -1) {
          setCsvError('CSV headers must include: id, mrp, sellingPrice');
          return;
        }

        const parsed = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = parseCsvLine(lines[i]);
          const id = cols[idIdx];
          const mrp = Number(cols[mrpIdx]);
          const sp = Number(cols[spIdx]);
          const existing = data.products.find((p) => p.id === id);
          if (!existing) continue;
          if (Number.isNaN(mrp) || mrp <= 0 || Number.isNaN(sp) || sp <= 0 || sp > mrp) {
            setCsvError(`Row ${i + 1} (${id}): Invalid MRP (${cols[mrpIdx]}) or Selling Price (${cols[spIdx]}).`);
            return;
          }
          parsed.push({
            id,
            name: existing.name,
            oldMrp: existing.price,
            oldSp: existing.discountedPrice ?? existing.price,
            price: mrp,
            discountedPrice: sp,
            weight: weightIdx >= 0 && cols[weightIdx] ? cols[weightIdx] : existing.weight,
            stock: stockIdx >= 0 && cols[stockIdx] !== '' ? Number(cols[stockIdx]) : existing.stock,
          });
        }
        setCsvPreviewRows(parsed);
      } catch (err) {
        setCsvError(err?.message || 'Unable to parse CSV file.');
      }
    };
    reader.readAsText(file);
  }

  async function handleCommitCsvImport() {
    if (!csvPreviewRows.length) return;
    setSavingPrices(true);
    try {
      const count = await bulkUpdateProductPricesAdmin(
        csvPreviewRows.map((r) => ({
          id: r.id,
          price: r.price,
          discountedPrice: r.discountedPrice,
          weight: r.weight,
          stock: r.stock,
          priceStatus: 'verified',
        }))
      );
      setCsvPreviewRows([]);
      addToast({ type: 'success', title: 'CSV Prices Imported', message: `Updated ${count} products in Firestore.` });
      await loadData();
    } catch (err) {
      addToast({ type: 'error', title: 'CSV Import Failed', message: err?.message });
    } finally {
      setSavingPrices(false);
    }
  }

  async function handleQuickStockChange(product, delta) {
    const nextStock = Math.max(0, Number(product.stock || 0) + delta);
    await upsertProductAdmin(product.id, { stock: nextStock, available: nextStock > 0 });
    setData((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === product.id ? { ...p, stock: nextStock, available: nextStock > 0 } : p
      ),
    }));
  }

  async function handleToggleAvailability(product) {
    const nextAvail = product.available === false;
    await upsertProductAdmin(product.id, { available: nextAvail });
    setData((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === product.id ? { ...p, available: nextAvail } : p
      ),
    }));
  }

  async function handleDeleteProduct(productId) {
    await deleteProductAdmin(productId);
    addToast({ type: 'info', title: 'Product Deleted', message: productId });
    await loadData();
  }

  async function handleSaveCategory(e) {
    e.preventDefault();
    const id = (catForm.id || slugify(catForm.name)).trim();
    if (!id || !catForm.name.trim()) return;
    await upsertCategoryAdmin(id, {
      id,
      name: catForm.name.trim(),
      shortName: catForm.name.trim().split(' ')[0],
      description: catForm.description.trim(),
    });
    setCatForm({ id: '', name: '', description: '' });
    addToast({ type: 'success', title: 'Category Saved', message: catForm.name });
    await loadData();
  }

  async function handleOrderStatusChange(order, nextStatus) {
    await updateOrderStatusAdmin(order.id, nextStatus, order.userId);
    const label = ORDER_STATUS_LABELS[nextStatus] || nextStatus;
    addToast({
      type: 'success',
      title: 'Order Updated',
      message: `${order.id} → ${label} (customer notified)`,
    });
    await loadData();
  }

  async function handleToggleCollectedItem(order, itemIdx) {
    const nextItems = (order.items || []).map((item, idx) =>
      idx === itemIdx ? { ...item, collected: !item.collected } : item
    );
    await updateOrderFieldsAdmin(order.id, { items: nextItems });
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === order.id ? { ...o, items: nextItems } : o)),
    }));
  }

  async function handlePrepareBill(order) {
    const billNumber =
      order.billNumber || `BILL-${(order.id || 'AVR').replace(/[^A-Z0-9]/gi, '').slice(-8)}`;
    await updateOrderFieldsAdmin(order.id, { billPrepared: true, billNumber });
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === order.id ? { ...o, billPrepared: true, billNumber } : o
      ),
    }));
    addToast({
      type: 'success',
      title: 'Bill Prepared',
      message: `${billNumber} is ready for ${order.id}.`,
    });
  }

  async function handleMarkPaymentStatus(order, nextPaymentStatus) {
    await updateOrderFieldsAdmin(order.id, { paymentStatus: nextPaymentStatus });
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === order.id ? { ...o, paymentStatus: nextPaymentStatus } : o
      ),
    }));
    addToast({
      type: 'success',
      title: 'Payment Status Updated',
      message: `${order.id} marked as ${nextPaymentStatus === 'paid' ? 'Paid' : 'Pending Store Cash'}.`,
    });
  }

  async function handleSaveCoupon(e) {
    e.preventDefault();
    if (!couponForm.code.trim()) return;
    await upsertCouponAdmin(couponForm.code, {
      type: couponForm.type,
      value: Number(couponForm.value),
      minOrder: Number(couponForm.minOrder || 0),
      label: couponForm.label.trim() || `${couponForm.value}${couponForm.type === 'percent' ? '%' : '₹'} off`,
      active: couponForm.active,
    });
    setCouponForm({ code: '', type: 'percent', value: '10', minOrder: '500', label: '', active: true });
    addToast({ type: 'success', title: 'Coupon Saved' });
    await loadData();
  }

  async function handleSaveBanner(e) {
    e.preventDefault();
    if (!bannerForm.title.trim()) return;
    const { id, ...rest } = bannerForm;
    await upsertBannerAdmin(id, rest);
    setBannerForm({
      id: null,
      badge: 'SPECIAL OFFER',
      title: '',
      subtitle: '',
      ctaText: 'Shop Now',
      ctaLink: '/shop',
      theme: 'emerald',
      active: true,
    });
    addToast({ type: 'success', title: 'Banner Saved' });
    await loadData();
  }

  return (
    <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 py-4 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div className="lg:col-span-3">
        <AdminSidebar activeTab={activeTab} onChangeTab={setActiveTab} />
      </div>

      <div className="lg:col-span-9 space-y-6">
        <div className="bg-gradient-to-r from-emerald-50 via-white to-amber-50 border border-emerald-900/10 shadow-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-extrabold text-xl text-emerald-950 capitalize">
              {activeTab} Management
            </h1>
            <p className="text-xs text-slate-600">
              Role-verified AVRION SUPERMARKET Firestore administration
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={loadData} className="btn-outline text-xs py-2 px-3.5">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button type="button" onClick={handleSeedCatalog} className="btn-accent text-xs py-2 px-3.5">
              <Database className="w-3.5 h-3.5" /> Seed 23 Categories &amp; Catalog
            </button>
          </div>
        </div>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <DashboardCards
              totalProducts={data.products.length}
              totalOrders={data.orders.length}
              totalCustomers={data.customers.length}
              totalRevenue={totalRevenue}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="market-card rounded-3xl p-6 space-y-4">
                <h2 className="font-display font-bold text-base text-slate-900">
                  Sales Overview by Category
                </h2>
                {salesByCategory.length === 0 ? (
                  <p className="text-xs text-slate-500">No live orders recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {salesByCategory.map(([cat, amount]) => {
                      const pct = totalRevenue ? Math.round((amount / totalRevenue) * 100) : 0;
                      return (
                        <div key={cat} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-700 font-medium capitalize">{cat.replace(/-/g, ' ')}</span>
                            <span className="text-emerald-700 font-bold">
                              {formatCurrency(amount)} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-600 to-orange-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="market-card rounded-3xl p-6 space-y-4">
                <h2 className="font-display font-bold text-base text-slate-900">
                  Low Stock Alerts (&le; 10 units)
                </h2>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {data.products.filter((p) => (p.stock ?? 0) <= 10).length === 0 ? (
                    <p className="text-xs text-slate-500">All live inventory levels healthy.</p>
                  ) : (
                    data.products
                      .filter((p) => (p.stock ?? 0) <= 10)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#FAF8F2] border border-slate-200"
                        >
                          <span className="text-slate-800 font-medium truncate pr-2">{p.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold shrink-0">
                            {p.stock ?? 0} left
                          </span>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS & INVENTORY */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <form onSubmit={handleSaveProduct} className="market-card rounded-3xl p-6 space-y-4">
              <h2 className="font-display font-bold text-base text-slate-900">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Product Name"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="market-input"
                />
                <input
                  type="text"
                  required
                  placeholder="Brand"
                  value={prodForm.brand}
                  onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                  className="market-input"
                />
                <select
                  value={prodForm.categoryId}
                  onChange={(e) => handleCategoryChangeInForm(e.target.value)}
                  className="market-input"
                >
                  {availableCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={prodForm.subcategoryId}
                  onChange={(e) => setProdForm({ ...prodForm, subcategoryId: e.target.value })}
                  className="market-input"
                >
                  <option value="">Select Subcategory</option>
                  {availableSubcategories.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  placeholder="Original Price (₹)"
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                  className="market-input"
                />
                <input
                  type="number"
                  placeholder="Selling Price (₹)"
                  value={prodForm.discountedPrice}
                  onChange={(e) => setProdForm({ ...prodForm, discountedPrice: e.target.value })}
                  className="market-input"
                />
                <input
                  type="number"
                  required
                  placeholder="Stock Qty"
                  value={prodForm.stock}
                  onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                  className="market-input"
                />
                <input
                  type="text"
                  placeholder="Weight (e.g. 500 g / 1 L)"
                  value={prodForm.weight}
                  onChange={(e) => setProdForm({ ...prodForm, weight: e.target.value })}
                  className="market-input"
                />
                <input
                  type="text"
                  placeholder="Pack / Unit Note"
                  value={prodForm.unit}
                  onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}
                  className="market-input"
                />
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Product Image URL (or upload to Firebase Storage)"
                  value={prodForm.image}
                  onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                  className="market-input flex-1"
                />
                <label className="btn-outline text-xs px-3 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingImage ? 'Uploading...' : 'Upload Image'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>

              <textarea
                rows={2}
                placeholder="Product Description"
                value={prodForm.description}
                onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                className="market-input resize-none"
              />

              <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.available}
                    onChange={(e) => setProdForm({ ...prodForm, available: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  Available
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isFeatured}
                    onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isTrending}
                    onChange={(e) => setProdForm({ ...prodForm, isTrending: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  Trending
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isBestSeller}
                    onChange={(e) => setProdForm({ ...prodForm, isBestSeller: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isNewArrival}
                    onChange={(e) => setProdForm({ ...prodForm, isNewArrival: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  New Arrival
                </label>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-primary text-xs">
                  <Plus className="w-4 h-4" />
                  {editingProductId ? 'Update Product' : 'Add Product'}
                </button>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={() => setEditingProductId(null)}
                    className="btn-outline text-xs"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <div className="market-card rounded-3xl p-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 pr-4">Product</th>
                    <th className="py-2.5 pr-4">Category / Sub</th>
                    <th className="py-2.5 pr-4">Price &amp; Last Updated</th>
                    <th className="py-2.5 pr-4">Stock &amp; Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4">
                        <p className="font-bold text-slate-900">{p.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {p.brand} {p.weight ? `• ${p.weight}` : ''}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">
                        <span className="block font-medium">{p.categoryId}</span>
                        {p.subcategoryId && (
                          <span className="text-[10px] text-slate-400">{p.subcategoryId}</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-emerald-700 font-bold block">
                          {formatCurrency(p.discountedPrice ?? p.price)}
                          {p.price > (p.discountedPrice ?? p.price) && (
                            <span className="text-[10px] text-slate-400 line-through ml-1.5">
                              {formatCurrency(p.price)}
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          {p.priceStatus === 'verified' ? 'Verified' : 'Est. Ref.'} • {formatDate(p.priceUpdatedAt || p.updatedAt)}
                        </span>
                      </td>
                      <td className="py-3 pr-4 space-y-1">
                        <div className="inline-flex items-center gap-2 bg-[#FAF8F2] border border-slate-200 rounded-lg px-2 py-1">
                          <button
                            type="button"
                            onClick={() => handleQuickStockChange(p, -1)}
                            className="px-1.5 hover:text-slate-900 font-bold"
                          >
                            -
                          </button>
                          <span className="font-bold text-slate-900">{p.stock ?? 0}</span>
                          <button
                            type="button"
                            onClick={() => handleQuickStockChange(p, 1)}
                            className="px-1.5 hover:text-slate-900 font-bold"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(p)}
                          className={`block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            p.available !== false
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {p.available !== false ? 'Available' : 'Hidden'}
                        </button>
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => startEditProduct(p)}
                          className="p-1.5 rounded-lg bg-[#FAF8F2] border border-slate-200 text-slate-600 hover:text-emerald-700"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 rounded-lg bg-[#FAF8F2] border border-slate-200 text-slate-600 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PRICING & CSV MANAGER */}
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            {/* CSV Export / Import Card */}
            <div className="market-card rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    CSV Price Import &amp; Export
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Export current catalog CSV, update MRP / selling price / weight / stock, and import directly to Firestore.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExportPricingCsv}
                    className="btn-outline text-xs py-2 px-3.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Export Price CSV
                  </button>
                  <label className="btn-primary text-xs py-2 px-3.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Import CSV
                    <input type="file" accept=".csv,text/csv" onChange={handleCsvFileUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {csvError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                  {csvError}
                </div>
              )}

              {csvPreviewRows.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-emerald-800">
                      Ready to import {csvPreviewRows.length} validated product price updates
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCsvPreviewRows([])}
                        className="btn-outline text-xs py-1.5 px-3"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={savingPrices}
                        onClick={handleCommitCsvImport}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        <Save className="w-3.5 h-3.5" /> Commit CSV to Firestore
                      </button>
                    </div>
                  </div>

                  <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF8F2] text-slate-500">
                        <tr>
                          <th className="p-2.5">Product</th>
                          <th className="p-2.5">Old MRP / SP</th>
                          <th className="p-2.5">New MRP / SP</th>
                          <th className="p-2.5">Weight</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {csvPreviewRows.map((row) => (
                          <tr key={row.id}>
                            <td className="p-2.5 font-semibold text-slate-900">{row.name}</td>
                            <td className="p-2.5 text-slate-500">
                              {formatCurrency(row.oldMrp)} / {formatCurrency(row.oldSp)}
                            </td>
                            <td className="p-2.5 font-bold text-emerald-700">
                              {formatCurrency(row.price)} / {formatCurrency(row.discountedPrice)}
                            </td>
                            <td className="p-2.5 text-slate-600">{row.weight}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Bulk Price Editor */}
            <div className="market-card rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-base text-slate-900">
                    Bulk Price &amp; Pack Size Editor
                  </h2>
                  <p className="text-xs text-slate-500">
                    Edit MRP, selling price, or weight inline across categories and save in one batch.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={priceCategoryFilter}
                    onChange={(e) => setPriceCategoryFilter(e.target.value)}
                    className="market-input py-1.5 text-xs w-48"
                  >
                    <option value="all">All Categories</option>
                    {availableCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={bulkPercentDelta}
                      onChange={(e) => setBulkPercentDelta(e.target.value)}
                      placeholder="% +/-"
                      className="market-input py-1.5 text-xs w-20"
                    />
                    <button
                      type="button"
                      onClick={applyPercentToFilteredRows}
                      className="btn-outline py-1.5 px-3 text-xs shrink-0"
                    >
                      Apply %
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={savingPrices || Object.keys(bulkEdits).length === 0}
                    onClick={handleSaveBulkEdits}
                    className="btn-primary py-1.5 px-4 text-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Bulk Changes ({Object.keys(bulkEdits).length})
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 pr-3">Product</th>
                      <th className="py-2.5 pr-3">Weight / Qty</th>
                      <th className="py-2.5 pr-3">MRP (₹)</th>
                      <th className="py-2.5 pr-3">Selling Price (₹)</th>
                      <th className="py-2.5 pr-3">Discount</th>
                      <th className="py-2.5">Last Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.products
                      .filter((p) => priceCategoryFilter === 'all' || p.categoryId === priceCategoryFilter)
                      .map((p) => {
                        const patch = bulkEdits[p.id] || {};
                        const mrpVal = patch.price ?? String(p.price ?? '');
                        const spVal = patch.discountedPrice ?? String(p.discountedPrice ?? p.price ?? '');
                        const wtVal = patch.weight ?? (p.weight || '');
                        const pct = calcDiscountPercent(Number(mrpVal), Number(spVal));

                        return (
                          <tr key={p.id}>
                            <td className="py-2.5 pr-3">
                              <p className="font-bold text-slate-900">{p.name}</p>
                              <p className="text-[11px] text-slate-500">{p.brand}</p>
                            </td>
                            <td className="py-2.5 pr-3">
                              <input
                                type="text"
                                value={wtVal}
                                onChange={(e) => handleBulkFieldChange(p.id, 'weight', e.target.value)}
                                className="market-input py-1 px-2 text-xs w-28"
                              />
                            </td>
                            <td className="py-2.5 pr-3">
                              <input
                                type="number"
                                value={mrpVal}
                                onChange={(e) => handleBulkFieldChange(p.id, 'price', e.target.value)}
                                className="market-input py-1 px-2 text-xs w-24"
                              />
                            </td>
                            <td className="py-2.5 pr-3">
                              <input
                                type="number"
                                value={spVal}
                                onChange={(e) => handleBulkFieldChange(p.id, 'discountedPrice', e.target.value)}
                                className="market-input py-1 px-2 text-xs w-24"
                              />
                            </td>
                            <td className="py-2.5 pr-3 font-bold text-orange-600">
                              {pct > 0 ? `${pct}% OFF` : '0%'}
                            </td>
                            <td className="py-2.5 text-[11px] text-slate-500">
                              <span className="block">{p.priceStatus === 'verified' ? 'Verified' : 'Est. Ref.'}</span>
                              <span>{formatDate(p.priceUpdatedAt || p.updatedAt)}</span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <form onSubmit={handleSaveCategory} className="market-card rounded-3xl p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-slate-900">
                Add / Update Category
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Category Name"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="market-input"
                />
                <input
                  type="text"
                  placeholder="Slug ID (optional)"
                  value={catForm.id}
                  onChange={(e) => setCatForm({ ...catForm, id: e.target.value })}
                  className="market-input"
                />
              </div>
              <input
                type="text"
                placeholder="Description"
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                className="market-input"
              />
              <button type="submit" className="btn-primary text-xs">
                Save Category
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.categories.map((cat) => (
                <div
                  key={cat.id}
                  className="market-card p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{cat.name}</p>
                    <p className="text-[11px] text-slate-500">{cat.id}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCategoryAdmin(cat.id).then(loadData)}
                    className="p-2 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS, BILLING & PAYMENTS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {data.orders.length === 0 ? (
              <div className="market-card rounded-3xl p-10 text-center text-xs text-slate-500">
                No customer orders in Firestore yet.
              </div>
            ) : (
              data.orders.map((order) => {
                const items = order.items || [];
                const collectedCount = items.filter((i) => i.collected).length;
                const isPaid = order.paymentStatus === 'paid';
                const isCashAtStore =
                  order.paymentMethod === 'cash_at_store' || order.paymentMethod === 'cod';

                return (
                  <div key={order.id} className="market-card p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-slate-900">
                            {order.id} • {order.customerName}
                          </p>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FAF8F2] border border-slate-200 text-slate-700">
                            {order.billNumber || `BILL-${(order.id || '').slice(-8)}`}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              isPaid
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-orange-50 border-orange-200 text-orange-700'
                            }`}
                          >
                            {isCashAtStore ? 'Cash at Store' : 'Pay Online'} •{' '}
                            {isPaid ? 'Paid' : 'Pending'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                          <span>{formatDate(order.createdAt)}</span>
                          <span>• Phone: {order.phone}</span>
                          {order.pickupSlot && (
                            <span className="text-emerald-700 font-semibold">
                              • Slot: {order.pickupSlot}
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Store className="w-3.5 h-3.5 text-emerald-600" />
                          {order.pickupStore || STORE_INFO.address}
                        </p>
                        {order.pickupNotes && (
                          <p className="text-xs text-orange-700 font-medium">
                            Packing Note: {order.pickupNotes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-emerald-900 mr-1">
                          {formatCurrency(order.totalAmount)}
                        </span>
                        <select
                          value={order.status}
                          onChange={(e) => handleOrderStatusChange(order, e.target.value)}
                          className="market-input py-1.5 text-xs w-44 font-semibold"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_LABELS[st] || st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Collect Products Checklist */}
                    <div className="bg-[#FAF8F2] border border-slate-200 rounded-2xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">
                          Collect Products Checklist ({collectedCount}/{items.length} packed)
                        </span>
                        {order.billPrepared && (
                          <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                            <FileCheck2 className="w-3.5 h-3.5" /> Bill Prepared
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {items.map((item, idx) => (
                          <label
                            key={`${item.productId || idx}-${idx}`}
                            className={`flex items-center justify-between gap-2 p-2 rounded-xl border text-xs cursor-pointer transition ${
                              item.collected
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={Boolean(item.collected)}
                                onChange={() => handleToggleCollectedItem(order, idx)}
                                className="accent-emerald-600"
                              />
                              <span className="truncate font-medium">
                                {item.name} × {item.quantity}
                              </span>
                            </span>
                            <span className="font-bold shrink-0">
                              {formatCurrency((item.unitPrice ?? item.price) * item.quantity)}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Admin Quick Operations: Accept, Prepare Bill, Payment & Invoice */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {order.status === 'new_order' && (
                        <button
                          type="button"
                          onClick={() => handleOrderStatusChange(order, 'accepted')}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Accept Order
                        </button>
                      )}
                      {order.status === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => handleOrderStatusChange(order, 'preparing')}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          Start Preparing
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button
                          type="button"
                          onClick={() => handleOrderStatusChange(order, 'ready_for_pickup')}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          Mark Ready for Pickup
                        </button>
                      )}
                      {order.status === 'ready_for_pickup' && (
                        <button
                          type="button"
                          onClick={() => handleOrderStatusChange(order, 'completed')}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          Complete Pickup
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handlePrepareBill(order)}
                        className="btn-outline py-1.5 px-3 text-xs"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        {order.billPrepared ? 'Bill Ready ✓' : 'Prepare Bill'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="btn-outline py-1.5 px-3 text-xs"
                      >
                        <Printer className="w-3.5 h-3.5" /> View / Print Bill
                      </button>

                      {isCashAtStore && (
                        <button
                          type="button"
                          onClick={() =>
                            handleMarkPaymentStatus(
                              order,
                              isPaid ? 'pending_store_cash' : 'paid'
                            )
                          }
                          className={`py-1.5 px-3 rounded-xl text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                            isPaid
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-orange-50 border-orange-200 text-orange-800 hover:bg-orange-100'
                          }`}
                        >
                          <IndianRupee className="w-3.5 h-3.5" />
                          {isPaid ? 'Store Cash Collected ✓' : 'Mark Cash Collected'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* CUSTOMER FEEDBACK & RATINGS */}
        {activeTab === 'feedback' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { key: 'productQuality', label: 'Product Quality' },
                { key: 'pricing', label: 'Pricing & Offers' },
                { key: 'shoppingExperience', label: 'Shopping Experience' },
                { key: 'staffService', label: 'Staff Service' },
              ].map((metric) => {
                const count = data.feedback.length;
                const avg = count
                  ? (
                      data.feedback.reduce(
                        (sum, f) => sum + Number(f[metric.key] || 0),
                        0
                      ) / count
                    ).toFixed(1)
                  : '—';
                return (
                  <div key={metric.key} className="market-card p-5 space-y-1">
                    <p className="text-xs font-semibold text-slate-500">{metric.label}</p>
                    <p className="font-display font-extrabold text-2xl text-emerald-900 flex items-center gap-1.5">
                      {avg} <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    </p>
                    <p className="text-[11px] text-slate-500">{count} responses</p>
                  </div>
                );
              })}
            </div>

            {data.feedback.length === 0 ? (
              <div className="market-card rounded-3xl p-10 text-center space-y-2">
                <MessageSquareHeart className="w-9 h-9 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-slate-900">No Customer Feedback Yet</p>
                <p className="text-xs text-slate-500">
                  Customers are invited to rate product quality, pricing, shopping experience, and staff service once an order is marked Completed.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.feedback.map((fb) => (
                  <div key={fb.id} className="market-card p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {fb.customerName || 'Customer'} • Order {fb.orderId}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {fb.billNumber ? `${fb.billNumber} • ` : ''}
                          {formatDate(fb.createdAt)}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 border border-emerald-200 text-emerald-800">
                        Avg {fb.overallRating || 5} / 5 ★
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="bg-[#FAF8F2] rounded-xl p-2.5 border border-slate-200">
                        <span className="text-slate-500 block text-[11px]">Product Quality</span>
                        <span className="font-bold text-slate-900">{fb.productQuality}/5 ★</span>
                      </div>
                      <div className="bg-[#FAF8F2] rounded-xl p-2.5 border border-slate-200">
                        <span className="text-slate-500 block text-[11px]">Pricing</span>
                        <span className="font-bold text-slate-900">{fb.pricing}/5 ★</span>
                      </div>
                      <div className="bg-[#FAF8F2] rounded-xl p-2.5 border border-slate-200">
                        <span className="text-slate-500 block text-[11px]">Shopping Exp.</span>
                        <span className="font-bold text-slate-900">{fb.shoppingExperience}/5 ★</span>
                      </div>
                      <div className="bg-[#FAF8F2] rounded-xl p-2.5 border border-slate-200">
                        <span className="text-slate-500 block text-[11px]">Staff Service</span>
                        <span className="font-bold text-slate-900">{fb.staffService}/5 ★</span>
                      </div>
                    </div>

                    {fb.comment && (
                      <p className="text-xs text-slate-700 bg-emerald-50/50 border border-emerald-100 rounded-xl p-3">
                        “{fb.comment}”
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* COUPONS */}
        {activeTab === 'coupons' && (
          <div className="space-y-6">
            <form onSubmit={handleSaveCoupon} className="market-card rounded-3xl p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-slate-900">
                Create / Update Coupon
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Code (e.g. AVRION15)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                  className="market-input uppercase"
                />
                <select
                  value={couponForm.type}
                  onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                  className="market-input"
                >
                  <option value="percent">Percent (%)</option>
                  <option value="flat">Flat (₹)</option>
                </select>
                <input
                  type="number"
                  required
                  placeholder="Value"
                  value={couponForm.value}
                  onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                  className="market-input"
                />
                <input
                  type="number"
                  placeholder="Min Order (₹)"
                  value={couponForm.minOrder}
                  onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })}
                  className="market-input"
                />
              </div>
              <input
                type="text"
                placeholder="Display Label (e.g. 15% off weekend orders)"
                value={couponForm.label}
                onChange={(e) => setCouponForm({ ...couponForm, label: e.target.value })}
                className="market-input"
              />
              <button type="submit" className="btn-primary text-xs">
                Save Coupon
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.coupons.map((c) => (
                <div
                  key={c.code}
                  className="market-card p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-extrabold text-sm text-orange-600">{c.code}</p>
                    <p className="text-xs text-slate-700">{c.label}</p>
                    <p className="text-[11px] text-slate-500">Min order: {formatCurrency(c.minOrder)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCouponAdmin(c.code).then(loadData)}
                    className="p-2 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BANNERS */}
        {activeTab === 'banners' && (
          <div className="space-y-6">
            <form onSubmit={handleSaveBanner} className="market-card rounded-3xl p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-slate-900">
                Add Promotional Banner
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Badge (e.g. WEEKEND RESERVE)"
                  value={bannerForm.badge}
                  onChange={(e) => setBannerForm({ ...bannerForm, badge: e.target.value })}
                  className="market-input"
                />
                <select
                  value={bannerForm.theme}
                  onChange={(e) => setBannerForm({ ...bannerForm, theme: e.target.value })}
                  className="market-input"
                >
                  <option value="emerald">Emerald Theme</option>
                  <option value="gold">Orange &amp; Yellow Theme</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Headline"
                value={bannerForm.title}
                onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                className="market-input"
              />
              <input
                type="text"
                placeholder="Subtitle"
                value={bannerForm.subtitle}
                onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                className="market-input"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="CTA Button Text"
                  value={bannerForm.ctaText}
                  onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })}
                  className="market-input"
                />
                <input
                  type="text"
                  placeholder="CTA Route (e.g. /category/electronics-accessories)"
                  value={bannerForm.ctaLink}
                  onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })}
                  className="market-input"
                />
              </div>
              <button type="submit" className="btn-primary text-xs">
                Save Banner
              </button>
            </form>

            <div className="space-y-3">
              {data.banners.map((b) => (
                <div
                  key={b.id}
                  className="market-card p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-extrabold text-orange-600 uppercase">{b.badge}</span>
                    <p className="text-sm font-bold text-slate-900">{b.title}</p>
                    <p className="text-xs text-slate-600">{b.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBannerAdmin(b.id).then(loadData)}
                    className="p-2 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="market-card rounded-3xl p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Phone</th>
                  <th className="py-2.5 pr-4">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-bold text-slate-900">
                      {c.displayName || 'Customer'}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{c.email}</td>
                    <td className="py-3 pr-4 text-slate-500">{c.phone || '—'}</td>
                    <td className="py-3 pr-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {c.role || 'customer'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <InvoiceModal
          order={invoiceOrder}
          open={Boolean(invoiceOrder)}
          onClose={() => setInvoiceOrder(null)}
        />
      </div>
    </div>
  );
}
