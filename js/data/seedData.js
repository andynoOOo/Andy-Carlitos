export const CATEGORIES = [
  { id: 'electronica', name: 'Electrónica y tecnología', nameEn: 'Electronics & Tech', icon: 'cpu' },
  { id: 'celulares-pc', name: 'Celulares y computadoras', nameEn: 'Phones & Computers', icon: 'laptop' },
  { id: 'tv-gaming', name: 'Televisores y videojuegos', nameEn: 'TVs & Gaming', icon: 'gamepad-2' },
  { id: 'electrodomesticos', name: 'Electrodomésticos', nameEn: 'Appliances', icon: 'refrigerator' },
  { id: 'hogar-deco', name: 'Hogar y decoración', nameEn: 'Home & Decor', icon: 'lamp' },
  { id: 'herramientas', name: 'Herramientas y construcción', nameEn: 'Tools & Construction', icon: 'wrench' },
  { id: 'ropa', name: 'Ropa y accesorios', nameEn: 'Apparel & Accessories', icon: 'shirt' },
  { id: 'deportes', name: 'Deportes', nameEn: 'Sports & Outdoors', icon: 'bike' },
  { id: 'juguetes', name: 'Juguetes', nameEn: 'Toys & Collectibles', icon: 'blocks' },
  { id: 'belleza', name: 'Belleza y cuidado personal', nameEn: 'Beauty & Personal Care', icon: 'sparkles' },
  { id: 'muebles', name: 'Muebles', nameEn: 'Furniture', icon: 'armchair' },
  { id: 'temporada', name: 'Productos de temporada', nameEn: 'Seasonal Goods', icon: 'sun' },
  { id: 'lotes-pallets', name: 'Lotes de mercancía (cajas y pallets)', nameEn: 'Wholesale Lots & Pallets', icon: 'boxes' },
];

export const CONDITIONS = ['Nuevo', 'Caja abierta', 'Reacondicionado', 'Usado', 'Devolución inspeccionada'];

export const ORIGIN_COMPANIES = [
  { id: 'walmart', name: 'Walmart (Demo)', sector: 'Hipermercados', lotsCount: 42 },
  { id: 'amazon', name: 'Amazon (Demo)', sector: 'E-commerce Global', lotsCount: 68 },
  { id: 'target', name: 'Target (Demo)', sector: 'Departamental', lotsCount: 31 },
  { id: 'costco', name: 'Costco (Demo)', sector: 'Club Mayorista', lotsCount: 27 },
  { id: 'bestbuy', name: 'Best Buy (Demo)', sector: 'Tecnología', lotsCount: 35 },
  { id: 'homedepot', name: 'Home Depot (Demo)', sector: 'Ferretería y Hogar', lotsCount: 24 },
  { id: 'regional', name: 'Cadenas Regionales (Demo)', sector: 'Retail Andino / LATAM', lotsCount: 53 },
];

export const REGIONS = {
  EC: {
    code: 'EC', name: 'Ecuador', flag: '🇪🇨', currency: 'USD', symbol: '$', fxRate: 1.0,
    taxName: 'IVA', taxRate: 0.15, shippingBaseUsd: 6.5, shippingPerKgUsd: 0.85, commissionDelta: 0,
    localPayments: [
      { id: 'payphone', name: 'PayPhone (Sandbox EC)', desc: 'Pago instantáneo con número celular o tarjeta local' },
      { id: 'datafast', name: 'Datafast / Medianet (Sandbox EC)', desc: 'Corriente o diferido con bancos ecuatorianos' },
    ],
    carriers: ['Servientrega Ecuador (Operador Integrado)', 'Urbano Express EC', 'Envío propio del vendedor'],
  },
  CO: {
    code: 'CO', name: 'Colombia', flag: '🇨🇴', currency: 'COP', symbol: 'COP $', fxRate: 4150,
    taxName: 'IVA', taxRate: 0.19, shippingBaseUsd: 5.5, shippingPerKgUsd: 0.75, commissionDelta: 0.5,
    localPayments: [
      { id: 'pse', name: 'PSE Débito Bancario (Sandbox CO)', desc: 'Transferencia inmediata desde bancos de Colombia' },
      { id: 'nequi', name: 'Nequi / Daviplata (Sandbox CO)', desc: 'Billetera móvil verificada' },
    ],
    carriers: ['Coordinadora (Operador Integrado)', 'Servientrega CO', 'Envío propio del vendedor'],
  },
  MX: {
    code: 'MX', name: 'México', flag: '🇲🇽', currency: 'MXN', symbol: 'MX$', fxRate: 19.8,
    taxName: 'IVA', taxRate: 0.16, shippingBaseUsd: 6.0, shippingPerKgUsd: 0.8, commissionDelta: 0,
    localPayments: [
      { id: 'spei', name: 'SPEI Transferencia (Sandbox MX)', desc: 'Acreditación instantánea 24/7' },
      { id: 'oxxo', name: 'OXXO Pay (Sandbox MX)', desc: 'Referencia de pago en tienda' },
    ],
    carriers: ['Estafeta (Operador Integrado)', 'DHL Express MX', 'Envío propio del vendedor'],
  },
  PE: {
    code: 'PE', name: 'Perú', flag: '🇵🇪', currency: 'PEN', symbol: 'S/', fxRate: 3.75,
    taxName: 'IGV', taxRate: 0.18, shippingBaseUsd: 5.8, shippingPerKgUsd: 0.78, commissionDelta: 0.5,
    localPayments: [
      { id: 'yape', name: 'Yape / Plin (Sandbox PE)', desc: 'Pago QR inmediato en soles' },
      { id: 'niubiz', name: 'Niubiz / PagoEfectivo (Sandbox PE)', desc: 'Código CIP o tarjeta local' },
    ],
    carriers: ['Olva Courier (Operador Integrado)', 'Shalom Cargo', 'Envío propio del vendedor'],
  },
  CL: {
    code: 'CL', name: 'Chile', flag: '🇨🇱', currency: 'CLP', symbol: 'CLP $', fxRate: 950,
    taxName: 'IVA', taxRate: 0.19, shippingBaseUsd: 6.2, shippingPerKgUsd: 0.82, commissionDelta: 0,
    localPayments: [
      { id: 'webpay', name: 'Webpay Plus / Transbank (Sandbox CL)', desc: 'Redcompra, débito y crédito nacional' },
      { id: 'khipu', name: 'Khipu Transferencia (Sandbox CL)', desc: 'Transferencia simplificada bancaria' },
    ],
    carriers: ['Chilexpress (Operador Integrado)', 'Blue Express', 'Envío propio del vendedor'],
  },
};

function makeHash(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return '0x' + (h >>> 0).toString(16).padStart(8, '0') + 'a7f';
}

export function createSeedData() {
  const now = Date.now(), min = 60000, hr = 3600000;
  const users = [
    {
      id: 'usr-buyer-1', name: 'Camila Mendoza', alias: 'CMendoza_EC', email: 'camila.comprador@liquidex.demo',
      phone: '+593 99 412 8830', role: 'buyer', status: 'active', verifiedEmail: true, verifiedPhone: true,
      vipMember: true, reputation: 4.9, completedDeals: 27, totalSpentUsd: 8420, avatar: 'CM', tier: 'Diamante',
      favorites: ['prod-01', 'prod-04', 'prod-07'], brandAlerts: ['Apple', 'Dyson', 'Sony'],
      addresses: [
        { id: 'addr-1', label: 'Oficina Principal', recipient: 'Camila Mendoza', city: 'Quito', zone: 'Norte / Iñaquito', country: 'EC', street: 'Av. Amazonas N34-120 y Naciones Unidas', isDefault: true },
        { id: 'addr-2', label: 'Bodega Logística', recipient: 'Camila Mendoza', city: 'Guayaquil', zone: 'Vía a Daule', country: 'EC', street: 'Km 11.5 Vía a Daule, Bodega 14', isDefault: false },
      ],
      savedPayments: [
        { id: 'pm-1', brand: 'Visa', last4: '4242', exp: '09/28', token: 'tok_sim_visa_4242', holder: 'CAMILA MENDOZA' },
        { id: 'pm-2', brand: 'PayPhone EC', last4: '8830', exp: 'Verificado', token: 'tok_sim_pp_8830', holder: '+593 99 412 8830' },
      ],
      createdAt: now - 90 * 24 * hr,
    },
    {
      id: 'usr-vendor-1', name: 'Andina Liquidaciones Corp.', alias: 'AndinaCorp_Seller', email: 'operaciones@andinacorp.demo',
      phone: '+593 98 700 1122', role: 'vendor', status: 'active', verifiedEmail: true, verifiedPhone: true,
      kycStatus: 'verified', companyId: 'comp-1', reputation: 4.95, completedDeals: 148, totalSpentUsd: 0,
      avatar: 'AL', tier: 'Enterprise', plan: 'Enterprise', favorites: [], brandAlerts: [], addresses: [], savedPayments: [],
      createdAt: now - 140 * 24 * hr,
    },
    {
      id: 'usr-admin-1', name: 'Santiago Cevallos (Admin)', alias: 'Admin_Liquidex', email: 'admin@liquidex.demo',
      phone: '+593 99 000 0001', role: 'admin', status: 'active', verifiedEmail: true, verifiedPhone: true,
      reputation: 5.0, completedDeals: 0, totalSpentUsd: 0, avatar: 'SC', tier: 'Staff',
      favorites: [], brandAlerts: [], addresses: [], savedPayments: [], createdAt: now - 200 * 24 * hr,
    },
    {
      id: 'usr-buyer-2', name: 'Mateo Villacís', alias: 'MVillacis_B2B', email: 'mateo.b2b@correo.demo',
      phone: '+593 99 221 4455', role: 'buyer', status: 'active', verifiedEmail: true, verifiedPhone: true,
      vipMember: true, reputation: 4.85, completedDeals: 41, totalSpentUsd: 16890, avatar: 'MV', tier: 'Platino',
      favorites: [], brandAlerts: ['DeWalt'], addresses: [], savedPayments: [], createdAt: now - 110 * 24 * hr,
    },
    {
      id: 'usr-buyer-3', name: 'Valeria Paredes', alias: 'ValeP_Deals', email: 'valeria@correo.demo',
      phone: '+593 98 334 9087', role: 'buyer', status: 'active', verifiedEmail: true, verifiedPhone: true,
      reputation: 4.7, completedDeals: 19, totalSpentUsd: 5120, avatar: 'VP', tier: 'Oro',
      favorites: [], brandAlerts: ['Apple'], addresses: [], savedPayments: [], createdAt: now - 65 * 24 * hr,
    },
    {
      id: 'usr-buyer-4', name: 'Diego Santamaría', alias: 'DSanta_Retail', email: 'diego@correo.demo',
      phone: '+57 310 555 0199', role: 'buyer', status: 'active', verifiedEmail: true, verifiedPhone: true,
      reputation: 4.8, completedDeals: 33, totalSpentUsd: 11940, avatar: 'DS', tier: 'Platino',
      favorites: [], brandAlerts: [], addresses: [], savedPayments: [], createdAt: now - 82 * 24 * hr,
    },
    {
      id: 'usr-buyer-5', name: 'Cuenta Sospechosa Bot99', alias: 'FastBid_99', email: 'bot99@temp.demo',
      phone: '+593 91 000 9999', role: 'buyer', status: 'suspended', verifiedEmail: false, verifiedPhone: false,
      reputation: 2.1, completedDeals: 1, totalSpentUsd: 120, avatar: 'FB', tier: 'Suspendido',
      favorites: [], brandAlerts: [], addresses: [], savedPayments: [], createdAt: now - 12 * 24 * hr,
    },
  ];

  const companies = [
    { id: 'comp-1', name: 'Andina Liquidaciones Corp.', ruc: '1792845123001', country: 'EC', city: 'Quito', category: 'Electrónica, Hogar y Pallets', kycStatus: 'verified', plan: 'Enterprise', revenueUsd: 142600, activeLots: 14, rating: 4.95, apiKey: 'lq_live_demo_8f92a7c4b1e03d9941fa', webhookUrl: 'https://erp.andinacorp.demo/webhooks/liquidex' },
    { id: 'comp-2', name: 'Pacífico Retail Surplus S.A.', ruc: '0993112045001', country: 'EC', city: 'Guayaquil', category: 'Electrodomésticos y Temporada', kycStatus: 'verified', plan: 'Pro', revenueUsd: 89450, activeLots: 6, rating: 4.82, apiKey: 'lq_live_demo_3c11d8a5e092b41f77cc', webhookUrl: 'https://api.pacificosurplus.demo/sync' },
    { id: 'comp-3', name: 'Importadora TechNorte Ltda.', ruc: '900812445-3', country: 'CO', city: 'Bogotá', category: 'Celulares y Computadoras', kycStatus: 'pending', plan: 'Básico', revenueUsd: 0, activeLots: 0, rating: 0, apiKey: 'lq_test_demo_pendiente_kyc', webhookUrl: '' },
  ];

  function buildBids(prodId, startP, currP, inc, count) {
    const aliases = [
      { id: 'usr-buyer-2', alias: 'MVillacis_B2B' },
      { id: 'usr-buyer-3', alias: 'ValeP_Deals' },
      { id: 'usr-buyer-4', alias: 'DSanta_Retail' },
    ];
    const bids = [];
    const step = count > 1 ? Math.max(inc, Math.floor((currP - startP) / count)) : 0;
    for (let i = 0; i < count; i++) {
      const amt = i === count - 1 ? currP : Math.min(currP - inc, startP + step * i);
      const b = aliases[i % aliases.length];
      const ts = now - (count - i) * 14 * min;
      bids.push({ id: `bid-${prodId}-${i + 1}`, userId: b.id, bidderAlias: b.alias, amount: amt, timestamp: ts, hash: makeHash(`${prodId}-${amt}-${ts}`), isAutoExt: false });
    }
    return bids;
  }

  function makeHist(retail, start, curr) {
    return [
      { label: 'Retail', price: retail },
      { label: 'Sem -2', price: Math.round(retail * 0.78) },
      { label: 'Inicio', price: start },
      { label: 'Media', price: Math.round((start + curr) / 2) },
      { label: 'Actual', price: curr },
    ];
  }

  const raw = [
    { id: 'prod-01', title: 'MacBook Pro 14" M3 Pro (18GB RAM / 512GB SSD)', brand: 'Apple', category: 'celulares-pc', condition: 'Caja abierta', originCompany: 'Best Buy (Demo)', originType: 'Exhibición / Caja abierta', location: 'Quito, EC', image: './assets/products/prod-01.svg', modality: 'tradicional', retailPrice: 1999, startPrice: 980, currentPrice: 1240, minIncrement: 25, reservePrice: null, buyNowPrice: null, endOffset: 2 * min + 25000, bidCount: 11, isVip: true, isFeatured: true, views: 342, weightKg: 2.3, unitsCount: 1, grade: 'Grado A+', desc: 'Unidad de exhibición controlada con 2 ciclos de carga verificados. Incluye cargador MagSafe 3 original.' },
    { id: 'prod-02', title: 'Sony Bravia XR 65" OLED 4K + PS5 Slim Bundle', brand: 'Sony', category: 'tv-gaming', condition: 'Devolución inspeccionada', originCompany: 'Amazon (Demo)', originType: 'Devolución clasificada', location: 'Guayaquil, EC', image: './assets/products/prod-02.svg', modality: 'reserva', retailPrice: 2499, startPrice: 1050, currentPrice: 1380, minIncrement: 30, reservePrice: 1450, buyNowPrice: null, endOffset: 14 * min, bidCount: 9, isVip: false, isFeatured: true, views: 289, weightKg: 28.5, unitsCount: 2, grade: 'Grado A', desc: 'Combo de entretenimiento inspeccionado en laboratorio. Panel OLED intacto y PS5 Slim con DualSense.' },
    { id: 'prod-03', title: 'iPhone 15 Pro Max 256GB Titanio Natural Libre', brand: 'Apple', category: 'celulares-pc', condition: 'Reacondicionado', originCompany: 'Best Buy (Demo)', originType: 'Reacondicionado certificado', location: 'Quito, EC', image: './assets/products/prod-03.svg', modality: 'buy_now', retailPrice: 1199, startPrice: 620, currentPrice: 745, minIncrement: 20, reservePrice: null, buyNowPrice: 890, endOffset: 45 * min, bidCount: 8, isVip: false, isFeatured: true, views: 418, weightKg: 0.6, unitsCount: 1, grade: 'Grado A', desc: 'Equipo reacondicionado certificado con batería al 97%, IMEI libre y garantía de inspección.' },
    { id: 'prod-04', title: 'Pallet Electrónica Mixta Corporativa (42 Unidades)', brand: 'Mixto Corporativo', category: 'lotes-pallets', condition: 'Devolución inspeccionada', originCompany: 'Amazon (Demo)', originType: 'Pallet de almacén', location: 'Guayaquil, EC', image: './assets/products/prod-04.svg', modality: 'reserva', retailPrice: 6850, startPrice: 1500, currentPrice: 2340, minIncrement: 60, reservePrice: 2200, buyNowPrice: null, endOffset: 6 * min, bidCount: 14, isVip: true, isFeatured: true, views: 512, weightKg: 145.0, unitsCount: 42, grade: 'Grado A/B', desc: 'Pallet paletizado con manifiesto detallado: audífonos ANC, tablets, routers Wi-Fi 6E y accesorios smart home.' },
    { id: 'prod-05', title: 'Dyson V15 Detect Absolute Aspiradora Inalámbrica', brand: 'Dyson', category: 'electrodomesticos', condition: 'Caja abierta', originCompany: 'Target (Demo)', originType: 'Excedente de inventario', location: 'Cuenca, EC', image: './assets/products/prod-05.svg', modality: 'tradicional', retailPrice: 749, startPrice: 290, currentPrice: 415, minIncrement: 15, reservePrice: null, buyNowPrice: null, endOffset: 22 * min, bidCount: 7, isVip: false, isFeatured: false, views: 194, weightKg: 5.4, unitsCount: 1, grade: 'Grado A+', desc: 'Cabezal láser detector de polvo microscópico y 7 accesorios originales completos.' },
    { id: 'prod-06', title: 'Kit Taladro + Atornillador DeWalt 20V MAX XR (6 Pzas)', brand: 'DeWalt', category: 'herramientas', condition: 'Nuevo', originCompany: 'Home Depot (Demo)', originType: 'Liquidación de temporada', location: 'Quito, EC', image: './assets/products/prod-06.svg', modality: 'buy_now', retailPrice: 529, startPrice: 195, currentPrice: 265, minIncrement: 15, reservePrice: null, buyNowPrice: 340, endOffset: 1.5 * hr, bidCount: 6, isVip: false, isFeatured: false, views: 231, weightKg: 7.8, unitsCount: 1, grade: 'Nuevo Sellado', desc: 'Motor Brushless, 2 baterías de 5.0Ah, cargador rápido y bolso de obra reforzado.' },
    { id: 'prod-07', title: 'Auriculares Bose QuietComfort Ultra ANC Espacial', brand: 'Bose', category: 'electronica', condition: 'Nuevo', originCompany: 'Costco (Demo)', originType: 'Sobrestock corporativo', location: 'Machala, EC', image: './assets/products/prod-07.svg', modality: 'tradicional', retailPrice: 429, startPrice: 180, currentPrice: 245, minIncrement: 10, reservePrice: null, buyNowPrice: null, endOffset: 9 * min, bidCount: 10, isVip: false, isFeatured: true, views: 276, weightKg: 0.9, unitsCount: 1, grade: 'Nuevo Sellado', desc: 'Cancelación de ruido líder con audio espacial CustomTune. Sellados de fábrica.' },
    { id: 'prod-08', title: 'Cafetera Automática Breville Barista Express Impress', brand: 'Breville', category: 'electrodomesticos', condition: 'Reacondicionado', originCompany: 'Target (Demo)', originType: 'Reacondicionado de fábrica', location: 'Quito, EC', image: './assets/products/prod-08.svg', modality: 'reserva', retailPrice: 899, startPrice: 340, currentPrice: 495, minIncrement: 20, reservePrice: 480, buyNowPrice: null, endOffset: 3 * hr, bidCount: 8, isVip: false, isFeatured: false, views: 168, weightKg: 11.4, unitsCount: 1, grade: 'Grado A', desc: 'Acero inoxidable con molinillo cónico integrado y prensado asistido. Calibrada.' },
    { id: 'prod-09', title: 'Lote 18 Cajas Calzado Deportivo Nike / Jordan', brand: 'Nike', category: 'ropa', condition: 'Nuevo', originCompany: 'Walmart (Demo)', originType: 'Temporada anterior', location: 'Guayaquil, EC', image: './assets/products/prod-09.svg', modality: 'reserva', retailPrice: 2880, startPrice: 780, currentPrice: 1060, minIncrement: 35, reservePrice: 1100, buyNowPrice: null, endOffset: 55 * min, bidCount: 9, isVip: true, isFeatured: true, views: 389, weightKg: 24.0, unitsCount: 18, grade: 'Nuevo en Caja', desc: 'Curva completa tallas US 7–12 con manifiesto de inventario verificado.' },
    { id: 'prod-10', title: 'Bicicleta MTB Trek Marlin 7 Gen 3 (29" Deore)', brand: 'Trek', category: 'deportes', condition: 'Usado', originCompany: 'Costco (Demo)', originType: 'Exhibición controlada', location: 'Cuenca, EC', image: './assets/products/prod-10.svg', modality: 'tradicional', retailPrice: 1099, startPrice: 450, currentPrice: 590, minIncrement: 20, reservePrice: null, buyNowPrice: null, endOffset: 4 * hr, bidCount: 6, isVip: false, isFeatured: false, views: 147, weightKg: 14.5, unitsCount: 1, grade: 'Grado B+', desc: 'Cuadro aluminio Alpha Silver M/L, horquilla RockShox Judy y frenos hidráulicos.' },
    { id: 'prod-11', title: 'Sofá Seccional Modular Nórdico 4 Plazas (Showroom)', brand: 'West Elm', category: 'muebles', condition: 'Caja abierta', originCompany: 'Target (Demo)', originType: 'Exhibición showroom', location: 'Quito, EC', image: './assets/products/prod-11.svg', modality: 'buy_now', retailPrice: 2150, startPrice: 550, currentPrice: 720, minIncrement: 30, reservePrice: null, buyNowPrice: 980, endOffset: 5 * hr, bidCount: 5, isVip: false, isFeatured: false, views: 134, weightKg: 62.0, unitsCount: 1, grade: 'Grado A', desc: 'Tapizado en lino antimanchas con base de roble macizo, retirado de exhibición.' },
    { id: 'prod-12', title: 'LEGO Technic Lamborghini Sián FKP 37 (3,696 Pzas)', brand: 'LEGO', category: 'juguetes', condition: 'Nuevo', originCompany: 'Walmart (Demo)', originType: 'Descontinuado', location: 'Guayaquil, EC', image: './assets/products/prod-12.svg', modality: 'tradicional', retailPrice: 449, startPrice: 210, currentPrice: 285, minIncrement: 10, reservePrice: null, buyNowPrice: null, endOffset: 18 * min, bidCount: 12, isVip: false, isFeatured: false, views: 263, weightKg: 6.2, unitsCount: 1, grade: 'Nuevo Sellado', desc: 'Set coleccionable escala 1:8 con sellos de fábrica intactos.' },
    { id: 'prod-13', title: 'Dyson Airwrap Multi-Styler Complete Long', brand: 'Dyson', category: 'belleza', condition: 'Caja abierta', originCompany: 'Best Buy (Demo)', originType: 'Caja abierta', location: 'Quito, EC', image: './assets/products/prod-13.svg', modality: 'buy_now', retailPrice: 599, startPrice: 260, currentPrice: 345, minIncrement: 15, reservePrice: null, buyNowPrice: 420, endOffset: 2.5 * hr, bidCount: 7, isVip: false, isFeatured: false, views: 215, weightKg: 2.8, unitsCount: 1, grade: 'Grado A+', desc: 'Estuche rígido y 6 cabezales Coanda completos. Probado en laboratorio.' },
    { id: 'prod-14', title: 'Lámpara Arco Mármol + Set Decoración (8 Pzas)', brand: 'Crate & Barrel', category: 'hogar-deco', condition: 'Caja abierta', originCompany: 'Home Depot (Demo)', originType: 'Liquidación catálogo hogar', location: 'Cuenca, EC', image: './assets/products/prod-14.svg', modality: 'tradicional', retailPrice: 680, startPrice: 220, currentPrice: 310, minIncrement: 15, reservePrice: null, buyNowPrice: null, endOffset: 6 * hr, bidCount: 5, isVip: false, isFeatured: false, views: 112, weightKg: 19.5, unitsCount: 8, grade: 'Grado A', desc: 'Base de mármol carrara, latón cepillado y 7 jarrones cerámicos de diseño.' },
    { id: 'prod-15', title: 'Lote Temporada Verano & Camping Coleman (24 Uds)', brand: 'Coleman', category: 'temporada', condition: 'Nuevo', originCompany: 'Walmart (Demo)', originType: 'Cambio de temporada', location: 'Machala, EC', image: './assets/products/prod-15.svg', modality: 'reserva', retailPrice: 2350, startPrice: 650, currentPrice: 920, minIncrement: 30, reservePrice: 900, buyNowPrice: null, endOffset: 8 * hr, bidCount: 8, isVip: false, isFeatured: false, views: 179, weightKg: 84.0, unitsCount: 24, grade: 'Nuevo Sellado', desc: '6 carpas 4 personas, 8 coolers térmicos Xtreme y 10 linternas LED recargables.' },
    { id: 'prod-16', title: 'Pallet Hogar & Pequeños Electrodomésticos (30 Uds)', brand: 'Oster / B+D', category: 'lotes-pallets', condition: 'Devolución inspeccionada', originCompany: 'Cadenas Regionales (Demo)', originType: 'Pallet de almacén', location: 'Guayaquil, EC', image: './assets/products/prod-16.svg', modality: 'tradicional', retailPrice: 3400, startPrice: 890, currentPrice: 1280, minIncrement: 40, reservePrice: null, buyNowPrice: null, endOffset: 35 * min, bidCount: 11, isVip: false, isFeatured: true, views: 308, weightKg: 118.0, unitsCount: 30, grade: 'Grado A/B', desc: 'Freidoras de aire, licuadoras profesionales, cafeteras y planchas con lista de empaque.' },
    { id: 'prod-17', title: 'Samsung Odyssey OLED G9 Monitor Curvo 49" 240Hz', brand: 'Samsung', category: 'electronica', condition: 'Reacondicionado', originCompany: 'Amazon (Demo)', originType: 'Reacondicionado certificado', location: 'Quito, EC', image: './assets/products/prod-17.svg', modality: 'reserva', retailPrice: 1799, startPrice: 650, currentPrice: 890, minIncrement: 25, reservePrice: 950, buyNowPrice: null, endOffset: 1.2 * hr, bidCount: 9, isVip: true, isFeatured: true, views: 334, weightKg: 15.8, unitsCount: 1, grade: 'Grado A', desc: 'Panel Dual QHD 5120x1440 curvo 1800R, 0.03ms GTG. Probado sin burn-in.' },
    { id: 'prod-18', title: 'Nintendo Switch OLED + 6 Títulos Sellados', brand: 'Nintendo', category: 'tv-gaming', condition: 'Nuevo', originCompany: 'Target (Demo)', originType: 'Descontinuado', location: 'Quito, EC', image: './assets/products/prod-18.svg', modality: 'buy_now', retailPrice: 589, startPrice: 240, currentPrice: 315, minIncrement: 15, reservePrice: null, buyNowPrice: 395, endOffset: 2.1 * hr, bidCount: 6, isVip: false, isFeatured: false, views: 251, weightKg: 2.1, unitsCount: 7, grade: 'Nuevo Sellado', desc: 'Consola edición OLED más 6 juegos físicos sellados en remate de inventario.' },
    { id: 'prod-19', title: 'Garmin Fenix 7X Pro Solar Zafiro (51mm)', brand: 'Garmin', category: 'deportes', condition: 'Caja abierta', originCompany: 'Costco (Demo)', originType: 'Caja abierta', location: 'Cuenca, EC', image: './assets/products/prod-19.svg', modality: 'tradicional', retailPrice: 899, startPrice: 390, currentPrice: 510, minIncrement: 15, reservePrice: null, buyNowPrice: null, endOffset: 3.8 * hr, bidCount: 7, isVip: false, isFeatured: false, views: 173, weightKg: 0.4, unitsCount: 1, grade: 'Grado A+', desc: 'Lente solar Power Sapphire, linterna LED y mapas topoactivos.' },
    { id: 'prod-20', title: 'Caja Master Cosmética & Skincare (36 Sets)', brand: 'La Roche-Posay', category: 'belleza', condition: 'Nuevo', originCompany: 'Cadenas Regionales (Demo)', originType: 'Excedente distribución', location: 'Guayaquil, EC', image: './assets/products/prod-20.svg', modality: 'buy_now', retailPrice: 1420, startPrice: 420, currentPrice: 540, minIncrement: 20, reservePrice: null, buyNowPrice: 690, endOffset: 7 * hr, bidCount: 5, isVip: false, isFeatured: false, views: 198, weightKg: 12.6, unitsCount: 36, grade: 'Nuevo Sellado', desc: 'Lote dermocosmético con vigencia mínima de 18 meses garantizada.' },
  ];

  const auctions = raw.map((p, idx) => {
    const bids = buildBids(p.id, p.startPrice, p.currentPrice, p.minIncrement, p.bidCount);
    const highest = bids[bids.length - 1];
    return {
      ...p,
      isDemo: true, demoLabel: 'Demo / Lote de demostración',
      startTime: now - (6 + idx) * hr, endTime: now + p.endOffset,
      bids, highestBidderId: highest?.userId || null, highestBidderAlias: highest?.bidderAlias || null,
      status: 'active', winnerId: null, vendorId: idx % 3 === 0 ? 'comp-2' : 'comp-1',
      description: p.desc, createdAt: now - (20 - idx) * hr, antiSnipingCount: 0,
      inspectionCert: {
        certId: `CERT-LQ-${202601 + idx}`, grade: p.grade, inspectedBy: 'Laboratorio Calidad Liquidex (Demo)',
        inspectedAt: new Date(now - (idx + 1) * 24 * hr).toISOString().split('T')[0],
        provenanceNote: `Lote de demostración clasificado (${p.originType}). Procedencia auditada mediante proveedor autorizado.`,
        checklist: ['Autenticidad y seriales validados', 'Prueba funcional de encendido e integridad', 'Clasificación estética y embalaje', 'Manifiesto de inventario cuadrado'],
        hash: makeHash(`CERT-${p.id}-${p.retailPrice}`),
      },
      priceHistory: makeHist(p.retailPrice, p.startPrice, p.currentPrice),
    };
  });

  auctions.push({
    id: 'prod-21', title: 'iPad Pro 13" M4 512GB Wi-Fi + Apple Pencil Pro (En Revisión)', brand: 'Apple',
    category: 'celulares-pc', condition: 'Caja abierta', originCompany: 'Best Buy (Demo)', originType: 'Caja abierta',
    location: 'Quito, EC', image: './assets/products/prod-01.svg', isDemo: true, demoLabel: 'Demo / Lote de demostración',
    modality: 'tradicional', retailPrice: 1599, startPrice: 790, currentPrice: 790, minIncrement: 20, reservePrice: null,
    buyNowPrice: null, startTime: now, endTime: now + 24 * hr, bids: [], highestBidderId: null, highestBidderAlias: null,
    status: 'pending_approval', winnerId: null, isVip: true, isFeatured: false, views: 12, weightKg: 1.4, unitsCount: 1,
    vendorId: 'comp-1', description: 'Lote enviado por proveedor verificado esperando moderación del administrador.',
    createdAt: now - 25 * min, antiSnipingCount: 0,
    inspectionCert: { certId: 'CERT-LQ-202621', grade: 'Grado A+', inspectedBy: 'Pendiente Auditoría', inspectedAt: new Date(now).toISOString().split('T')[0], provenanceNote: 'En cola de moderación.', checklist: ['Documentación cargada'], hash: makeHash('CERT-21') },
    priceHistory: makeHist(1599, 790, 790),
  });

  const orders = [
    {
      id: 'ORD-2026-8841', auctionId: 'prod-hist-1', auctionTitle: 'AirPods Max USB-C Medianoche (Lote Demo)',
      auctionImage: './assets/products/prod-07.svg', brand: 'Apple', retailPrice: 549, winningBid: 310,
      buyerId: 'usr-buyer-1', vendorId: 'comp-1', weightKg: 1.1, status: 'pending_payment',
      shippingCarrier: 'Servientrega Ecuador (Operador Integrado)',
      shippingAddress: 'Av. Amazonas N34-120 y Naciones Unidas, Quito, EC', trackingCode: null, paymentMethod: null,
      createdAt: now - 2 * hr,
      timeline: [
        { step: 'Adjudicado', done: true, date: new Date(now - 2 * hr).toLocaleString('es-EC') },
        { step: 'Pagado', done: false, date: null }, { step: 'Empacado', done: false, date: null },
        { step: 'En tránsito', done: false, date: null }, { step: 'Entregado', done: false, date: null },
      ],
    },
    {
      id: 'ORD-2026-8790', auctionId: 'prod-hist-2', auctionTitle: 'Monitor LG UltraGear 32" 4K 144Hz (Lote Demo)',
      auctionImage: './assets/products/prod-17.svg', brand: 'LG', retailPrice: 799, winningBid: 435,
      buyerId: 'usr-buyer-1', vendorId: 'comp-1', weightKg: 8.5, status: 'in_transit',
      shippingCarrier: 'Servientrega Ecuador (Operador Integrado)',
      shippingAddress: 'Av. Amazonas N34-120 y Naciones Unidas, Quito, EC', trackingCode: 'SRV-EC-99482104',
      paymentMethod: 'PayPhone (Sandbox EC)', subtotalUsd: 435, commissionUsd: 34.8, taxUsd: 70.47, shippingUsd: 13.73, totalUsd: 554.0,
      createdAt: now - 48 * hr,
      timeline: [
        { step: 'Adjudicado', done: true, date: new Date(now - 48 * hr).toLocaleString('es-EC') },
        { step: 'Pagado', done: true, date: new Date(now - 46 * hr).toLocaleString('es-EC') },
        { step: 'Empacado', done: true, date: new Date(now - 30 * hr).toLocaleString('es-EC') },
        { step: 'En tránsito', done: true, date: new Date(now - 10 * hr).toLocaleString('es-EC') },
        { step: 'Entregado', done: false, date: null },
      ],
    },
  ];

  const disputes = [
    { id: 'DSP-1042', orderId: 'ORD-2026-8601', buyerName: 'Valeria Paredes', vendorName: 'Pacífico Retail Surplus S.A.', itemTitle: 'Lote 10 Cafeteras Espresso (Lote Demo)', amountUsd: 460, reason: '1 unidad llegó con empaque dañado en transporte', status: 'open', createdAt: now - 14 * hr },
    { id: 'DSP-1039', orderId: 'ORD-2026-8512', buyerName: 'Mateo Villacís', vendorName: 'Andina Liquidaciones Corp.', itemTitle: 'Taladro Industrial 20V (Lote Demo)', amountUsd: 215, reason: 'Faltaba manual impreso (resuelto con crédito)', status: 'resolved', createdAt: now - 96 * hr },
  ];

  const notifications = [
    { id: 'notif-1', userId: 'usr-buyer-1', type: 'brand_alert', title: 'Alerta de Marca: Apple', message: 'Se publicó MacBook Pro 14" M3 Pro con 38% de ahorro estimado.', channel: 'Push + Email (Simulado)', read: false, link: '#/subasta/prod-01', createdAt: now - 25 * min },
    { id: 'notif-2', userId: 'usr-buyer-1', type: 'won', title: '¡Subasta ganada pendiente de pago!', message: 'Ganaste AirPods Max USB-C por $310. Completa el checkout.', channel: 'In-App + Email (Simulado)', read: false, link: '#/checkout/ORD-2026-8841', createdAt: now - 2 * hr },
    { id: 'notif-3', userId: 'usr-buyer-1', type: 'shipping', title: 'Pedido ORD-2026-8790 en tránsito', message: 'Servientrega EC registró salida hacia Quito (SRV-EC-99482104).', channel: 'Push (Simulado)', read: true, link: '#/comprador', createdAt: now - 10 * hr },
  ];

  const settings = {
    buyerCommissionPct: 8.0, sellerCommissionPct: 6.0, featuredFeeUsd: 29,
    antiSnipingWindowSec: 30, antiSnipingExtendSec: 60,
    enabledCategories: CATEGORIES.map(c => c.id),
    botSimulatorEnabled: false, region: 'EC', lang: 'es',
  };

  return { schemaVersion: '1.0.0', seededAt: now, currentUserId: 'usr-buyer-1', users, companies, auctions, orders, disputes, notifications, settings };
}
