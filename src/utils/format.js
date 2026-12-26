export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function calcDiscountPercent(mrp, sellingPrice) {
  const m = Number(mrp || 0);
  const s = Number(sellingPrice || 0);
  if (!m || !s || s >= m) return 0;
  return Math.round(((m - s) / m) * 100);
}

export function computeUnitPriceLabel(sellingPrice, weightText) {
  const price = Number(sellingPrice || 0);
  if (!price || !weightText) return null;
  const text = String(weightText).trim().toLowerCase();

  const multiMatch = text.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(kg|g|l|litre|litres|ml)\b/);
  let qtyVal = null;
  let unit = null;

  if (multiMatch) {
    qtyVal = parseFloat(multiMatch[1]) * parseFloat(multiMatch[2]);
    unit = multiMatch[3];
  } else {
    const singleMatch = text.match(/^(\d+(?:\.\d+)?)\s*(kg|g|l|litre|litres|ml)\b/);
    if (singleMatch) {
      qtyVal = parseFloat(singleMatch[1]);
      unit = singleMatch[2];
    }
  }

  if (!qtyVal || !unit || qtyVal <= 0) return null;

  if (unit === 'kg') {
    if (qtyVal === 1) return `${formatCurrency(price)}/kg`;
    return `${formatCurrency(Math.round(price / qtyVal))}/kg`;
  }
  if (unit === 'g') {
    return `${formatCurrency(Math.round((price / qtyVal) * 1000))}/kg`;
  }
  if (unit === 'l' || unit === 'litre' || unit === 'litres') {
    if (qtyVal === 1) return `${formatCurrency(price)}/L`;
    return `${formatCurrency(Math.round(price / qtyVal))}/L`;
  }
  if (unit === 'ml') {
    return `${formatCurrency(Math.round((price / qtyVal) * 1000))}/L`;
  }

  return null;
}

export function formatDate(input) {
  if (!input) return '—';
  const date = input?.toDate ? input.toDate() : new Date(input);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export const ORDER_STATUS_STEPS = [
  { key: 'new_order', label: 'New Order', description: 'Order received by store' },
  { key: 'accepted', label: 'Accepted', description: 'Store accepted your order' },
  { key: 'preparing', label: 'Preparing', description: 'Staff collecting & packing items' },
  { key: 'ready_for_pickup', label: 'Ready for Pickup', description: 'Bill prepared • Ready at counter' },
  { key: 'completed', label: 'Completed', description: 'Picked up from AVRION store' },
];

export const ORDER_STATUS_LABELS = {
  new_order: 'New Order',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for Pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
  awaiting_payment: 'Awaiting Payment',
};

export const STORE_INFO = {
  name: 'AVRION SUPERMARKET',
  branch: 'Chennai Flagship Store • Anna Nagar 2nd Avenue',
  address: 'No. 42, 2nd Avenue, Anna Nagar, Chennai, Tamil Nadu 600040',
  phone: '+91 44 4568 9200',
  email: 'support@avrionsupermarket.com',
  hours: '7:00 AM – 10:00 PM (All Days)',
  gstin: '33AABCA8421K1Z5',
  pickupSlots: [
    'Today • 4:00 PM – 6:00 PM',
    'Today • 6:00 PM – 8:00 PM',
    'Today • 8:00 PM – 9:45 PM',
    'Tomorrow • 9:00 AM – 11:00 AM',
    'Tomorrow • 11:00 AM – 1:00 PM',
  ],
};
