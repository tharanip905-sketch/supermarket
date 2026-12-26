// Generates bright, colourful, clean supermarket product illustrations (SVG data URIs)
// tailored to warm-white and pastel backgrounds so every product loads cleanly.

const CATEGORY_PALETTES = {
  fruits: { accent: '#EA580C', secondary: '#EF4444', bg1: '#FFF7ED', bg2: '#FEFCE8', shape: 'organic' },
  vegetables: { accent: '#16A34A', secondary: '#84CC16', bg1: '#F0FDF4', bg2: '#ECFDF5', shape: 'organic' },
  'rice-dal-pulses': { accent: '#D97706', secondary: '#059669', bg1: '#FEFCE8', bg2: '#FAF8F2', shape: 'jar' },
  'atta-flour-grains': { accent: '#B45309', secondary: '#F59E0B', bg1: '#FFFBEB', bg2: '#FAF8F2', shape: 'pouch' },
  'oil-ghee': { accent: '#CA8A04', secondary: '#16A34A', bg1: '#FEFCE8', bg2: '#ECFDF5', shape: 'bottle' },
  'dairy-products': { accent: '#0284C7', secondary: '#FACC15', bg1: '#F0F9FF', bg2: '#FFFDF7', shape: 'bottle' },
  'bakery-products': { accent: '#D97706', secondary: '#FB923C', bg1: '#FFF7ED', bg2: '#FFFBEB', shape: 'jar' },
  'snacks-biscuits': { accent: '#EA580C', secondary: '#FACC15', bg1: '#FFF7ED', bg2: '#FEFCE8', shape: 'pouch' },
  'chocolates-sweets': { accent: '#9A3412', secondary: '#F59E0B', bg1: '#FEF2F2', bg2: '#FFFBEB', shape: 'cube' },
  beverages: { accent: '#059669', secondary: '#F97316', bg1: '#ECFDF5', bg2: '#FFF7ED', shape: 'bottle' },
  'personal-care': { accent: '#10B981', secondary: '#EC4899', bg1: '#ECFDF5', bg2: '#FFF1F2', shape: 'serum' },
  'household-cleaning': { accent: '#0284C7', secondary: '#10B981', bg1: '#F0F9FF', bg2: '#ECFDF5', shape: 'bottle' },
  'home-kitchen': { accent: '#065F46', secondary: '#EA580C', bg1: '#FAF8F2', bg2: '#ECFDF5', shape: 'vessel' },
};

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderObjectShape(shape, accent, secondary, angle = 0) {
  const shift = angle === 1 ? 'translate(10, -4) scale(0.95)' : angle === 2 ? 'translate(-10, 4) scale(1.03)' : '';
  switch (shape) {
    case 'bottle':
    case 'serum':
      return `<g transform="${shift}">
        <rect x="168" y="88" width="64" height="28" rx="8" fill="${secondary}"/>
        <rect x="180" y="114" width="40" height="20" fill="#FFFDF9" stroke="${accent}" stroke-width="2"/>
        <rect x="142" y="134" width="116" height="164" rx="28" fill="url(#prodBody)" stroke="${accent}" stroke-width="2.5"/>
        <rect x="156" y="152" width="18" height="122" rx="9" fill="#ffffff" fill-opacity="0.55"/>
        <rect x="160" y="186" width="80" height="58" rx="10" fill="#ffffff" stroke="${secondary}" stroke-width="2"/>
      </g>`;
    case 'organic':
      return `<g transform="${shift}">
        <ellipse cx="182" cy="202" rx="66" ry="60" fill="${accent}" fill-opacity="0.9"/>
        <ellipse cx="232" cy="218" rx="48" ry="44" fill="${secondary}" fill-opacity="0.92"/>
        <circle cx="160" cy="182" r="14" fill="#ffffff" fill-opacity="0.3"/>
        <path d="M182 142 C192 112, 224 106, 232 124 C214 136, 196 142, 182 142 Z" fill="#15803D"/>
      </g>`;
    case 'cube':
      return `<g transform="${shift}">
        <polygon points="200,100 280,146 280,238 200,284 120,238 120,146" fill="url(#prodBody)" stroke="${accent}" stroke-width="2.5"/>
        <polyline points="120,146 200,192 280,146" fill="none" stroke="${secondary}" stroke-width="3"/>
        <line x1="200" y1="192" x2="200" y2="284" stroke="#ffffff" stroke-width="2.5"/>
      </g>`;
    default:
      return `<g transform="${shift}">
        <rect x="150" y="96" width="100" height="24" rx="8" fill="${secondary}"/>
        <rect x="128" y="120" width="144" height="172" rx="28" fill="url(#prodBody)" stroke="${accent}" stroke-width="2.5"/>
        <rect x="142" y="136" width="22" height="134" rx="11" fill="#ffffff" fill-opacity="0.45"/>
        <rect x="148" y="172" width="104" height="68" rx="12" fill="#ffffff" stroke="${secondary}" stroke-width="2"/>
      </g>`;
  }
}

export function createProductArtUrl({ name, brand, categoryId, angle = 0 }) {
  const palette = CATEGORY_PALETTES[categoryId] || CATEGORY_PALETTES.fruits;
  const shortBrand = escapeXml((brand || 'AVRION').toUpperCase().slice(0, 18));
  const shortName = escapeXml((name || 'Product').slice(0, 24));
  const angleLabel = angle === 1 ? 'SIDE VIEW' : angle === 2 ? 'PACK DETAIL' : 'FRESH PICK';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${palette.bg1}"/>
        <stop offset="100%" stop-color="${palette.bg2}"/>
      </linearGradient>
      <linearGradient id="prodBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="${palette.secondary}" stop-opacity="0.72"/>
      </linearGradient>
    </defs>

    <rect width="400" height="400" fill="url(#bgGrad)"/>
    <circle cx="200" cy="195" r="142" fill="#ffffff" fill-opacity="0.75"/>
    <ellipse cx="200" cy="304" rx="102" ry="16" fill="${palette.accent}" fill-opacity="0.14"/>

    ${renderObjectShape(palette.shape, palette.accent, palette.secondary, angle)}

    <text x="200" y="50" text-anchor="middle" fill="${palette.accent}" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="700" letter-spacing="2.5">${shortBrand}</text>
    <text x="200" y="352" text-anchor="middle" fill="#0F172A" font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="700">${shortName}</text>
    <text x="200" y="372" text-anchor="middle" fill="#64748B" font-family="Inter,system-ui,sans-serif" font-size="10" font-weight="600" letter-spacing="2">${angleLabel}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function buildProductGallery(product) {
  return [0, 1, 2].map((angle) =>
    createProductArtUrl({
      name: product.name,
      brand: product.brand,
      categoryId: product.categoryId,
      angle,
    })
  );
}
