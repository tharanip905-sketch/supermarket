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

/**
 * Computes human-readable unit price (e.g. "₹115/kg", "₹178/L") for weight/volume packs.
 * Returns null for non-measurable packs or single items.
 */
export function computeUnitPriceLabel(sellingPrice, weightText) {
  const price = Number(sellingPrice || 0);
  if (!price || !weightText) return null;
  const text = String(weightText).trim().toLowerCase();

  // Handle "2 × 1 L", "3 × 300 ml", "6 × 1 L"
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
    const perKg = (price / qtyVal) * 1000;
    return `${formatCurrency(Math.round(perKg))}/kg`;
  }
  if (unit === 'l' || unit === 'litre' || unit === 'litres') {
    if (qtyVal === 1) return `${formatCurrency(price)}/L`;
    return `${formatCurrency(Math.round(price / qtyVal))}/L`;
  }
  if (unit === 'ml') {
    const perL = (price / qtyVal) * 1000;
    return `${formatCurrency(Math.round(perL))}/L`;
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
  { key: 'processing', label: 'Processing', description: 'Order received & confirmed' },
  { key: 'packed', label: 'Packed', description: 'Quality checked & packed' },
  { key: 'shipped', label: 'Shipped', description: 'Out with delivery partner' },
  { key: 'delivered', label: 'Delivered', description: 'Handed over safely' },
];
