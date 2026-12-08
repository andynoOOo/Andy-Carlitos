import { CATEGORIES, ORIGIN_COMPANIES } from '../data/seedData.js';
import { renderProductCard } from '../components/productCard.js';
import { calcSavingsPct, formatMoney, escapeHtml } from '../utils/formatters.js';
import { t } from '../utils/i18n.js';

export function renderHomeView(state) {
  const lang = state.settings.lang;
  const region = state.settings.region;
  const active = state.auctions.filter(a => a.status === 'active' && state.settings.enabledCategories.includes(a.category));
  const user = state.users.find(u => u.id === state.currentUserId);

  const endingSoon = [...active].sort((a, b) => a.endTime - b.endTime).slice(0, 4);
  const newArrivals = [...active].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  const popular = [...active].sort((a, b) => (b.bids.length * 10 + b.views) - (a.bids.length * 10 + a.views)).slice(0, 4);
  const bestDeals = [...active].sort((a, b) => calcSavingsPct(b.retailPrice, b.currentPrice) - calcSavingsPct(a.retailPrice, a.currentPrice)).slice(0, 4);
  const vipLots = active.filter(a => a.isVip).slice(0, 4);

  const alertBrands = (user?.brandAlerts || []).map(b => b.toLowerCase());
  const recommended = active.filter(a => alertBrands.includes(a.brand.toLowerCase()) || user?.favorites?.includes(a.id)).slice(0, 4);
  const recList = recommended.length >= 2 ? recommended : active.slice(4, 8);

  const sectionGrid = (title, subtitle, items, viewAllHash, badgeHtml = '') => `
    <section class="max-w-7xl mx-auto px-4 mt-14">
      <div class="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="font-display font-bold text-2xl sm:text-3xl tracking-tight">${title}</h2>
            ${badgeHtml}
          </div>
          ${subtitle ? `<p class="text-sm text-zinc-500 dark:text-zinc-400 mt-1">${subtitle}</p>` : ''}
        </div>
        <a href="${viewAllHash}" class="text-xs sm:text-sm font-bold text-brand-500 hover:text-brand-600 inline-flex items-center gap-1">
          Ver catálogo completo <i data-lucide="arrow-right" class="w-4 h-4"></i>
        </a>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        ${items.map(a => renderProductCard(a, state)).join('')}
      </div>
    </section>
  `;

  return `
    <!-- Hero Banner -->
    <section class="relative overflow-hidden bg-obsidian-950 text-white border-b border-zinc-800 hero-mesh">
      <div class="max-w-7xl mx-auto px-4 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7 space-y-6">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-amber-300">
            <span class="w-2 h-2 rounded-full bg-brand-500 animate-ping"></span>
            Subastas de Liquidación Corporativa en Tiempo Real · ${active.length} lotes activos
          </div>
          <h1 class="font-display font-bold text-3xl sm:text-5xl lg:text-[3.3rem] leading-[1.08] tracking-tight">
            ${t('heroTitle', lang)}
          </h1>
          <p class="text-zinc-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            ${t('heroSub', lang)}
          </p>

          <!-- Hero Quick Search + Filters -->
          <form id="hero-search-form" class="flex flex-col sm:flex-row gap-2.5 max-w-xl">
            <div class="relative flex-1">
              <i data-lucide="search" class="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
              <input id="hero-search-input" type="text" placeholder="${t('searchPlaceholder', lang)}"
                class="w-full pl-10 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-zinc-400 text-sm focus:outline-none focus:border-brand-500 backdrop-blur-sm" />
            </div>
            <button type="submit" class="px-6 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm transition shadow-lg shadow-brand-500/25">
              Buscar
            </button>
          </form>

          <div class="flex flex-wrap gap-2 text-xs">
            <span class="text-zinc-400 self-center">Filtros rápidos:</span>
            <a href="#/catalogo?cat=lotes-pallets" class="px-3 py-1 rounded-full bg-white/10 hover:bg-brand-500 transition">📦 Pallets B2B</a>
            <a href="#/catalogo?mod=buy_now" class="px-3 py-1 rounded-full bg-white/10 hover:bg-brand-500 transition">⚡ Compra Inmediata</a>
            <a href="#/catalogo?vip=1" class="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500 hover:text-black transition">★ Exclusivos VIP</a>
            <a href="#/catalogo?cond=Nuevo" class="px-3 py-1 rounded-full bg-white/10 hover:bg-brand-500 transition">✨ Nuevos Sellados</a>
          </div>

          <div class="flex flex-wrap gap-3 pt-2">
            <a href="#/catalogo" class="px-6 py-3 rounded-xl bg-white text-obsidian-950 font-bold text-sm hover:bg-zinc-200 transition">
              ${t('exploreCatalog', lang)}
            </a>
            <a href="#/empresa" class="px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-sm hover:bg-white/20 transition">
              ${t('sellLots', lang)}
            </a>
          </div>
        </div>

        <!-- Live Hero Highlight Card -->
        <div class="lg:col-span-5">
          ${endingSoon[0] ? `
            <div class="rounded-3xl bg-obsidian-900/90 border border-zinc-800 p-5 shadow-2xl">
              <div class="flex items-center justify-between text-xs mb-3">
                <span class="inline-flex items-center gap-1.5 font-bold text-brand-400">
                  <span class="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span> LOTE DESTACADO POR TERMINAR
                </span>
                <span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold text-[10px]">DEMO</span>
              </div>
              <a href="#/subasta/${endingSoon[0].id}" class="block rounded-2xl overflow-hidden mb-4">
                <img src="${endingSoon[0].image}" alt="${escapeHtml(endingSoon[0].title)}" class="w-full aspect-[16/10] object-cover hover:scale-105 transition duration-500" />
              </a>
              <h3 class="font-bold text-base leading-snug mb-2">${escapeHtml(endingSoon[0].title)}</h3>
              <div class="grid grid-cols-3 gap-2 p-3 rounded-xl bg-obsidian-800 border border-zinc-800 text-center">
                <div>
                  <div class="text-[10px] text-zinc-400 uppercase">Retail</div>
                  <div class="text-xs font-semibold line-through text-zinc-400 tabular-nums">${formatMoney(endingSoon[0].retailPrice, region)}</div>
                </div>
                <div>
                  <div class="text-[10px] text-brand-400 uppercase font-bold">Oferta</div>
                  <div class="text-base font-extrabold text-white tabular-nums">${formatMoney(endingSoon[0].currentPrice, region)}</div>
                </div>
                <div>
                  <div class="text-[10px] text-amber-400 uppercase font-bold">Cierra en</div>
                  <div data-countdown="${endingSoon[0].endTime}" class="text-xs font-extrabold text-amber-400 tabular-nums mt-0.5">--:--</div>
                </div>
              </div>
              <a href="#/subasta/${endingSoon[0].id}" class="mt-4 block text-center py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm transition">
                Entrar a la subasta en vivo →
              </a>
            </div>
          ` : ''}
        </div>
      </div>

      <!-- Trust KPI Strip -->
      <div class="border-t border-white/10 bg-black/40">
        <div class="max-w-7xl mx-auto px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div><div class="font-display font-bold text-xl text-white">Hasta 70%</div><div class="text-xs text-zinc-400">Ahorro estimado vs. retail</div></div>
          <div><div class="font-display font-bold text-xl text-brand-400">100% Auditable</div><div class="text-xs text-zinc-400">Historial inmutable + Anti-Sniping</div></div>
          <div><div class="font-display font-bold text-xl text-white">13 Categorías</div><div class="text-xs text-zinc-400">Unidades individuales y pallets B2B</div></div>
          <div><div class="font-display font-bold text-xl text-amber-400">5 Países LATAM</div><div class="text-xs text-zinc-400">Inicio Ecuador → Expansión regional</div></div>
        </div>
      </div>
    </section>

    <!-- 13 Featured Categories -->
    <section class="max-w-7xl mx-auto px-4 mt-12">
      <div class="flex items-center justify-between mb-5">
        <h2 class="font-display font-bold text-2xl">${t('featuredCats', lang)} (13)</h2>
        <a href="#/catalogo" class="text-xs font-bold text-brand-500 hover:underline">Explorar todas →</a>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
        ${CATEGORIES.filter(c => state.settings.enabledCategories.includes(c.id)).map(cat => {
          const count = active.filter(a => a.category === cat.id).length;
          return `
            <a href="#/catalogo?cat=${cat.id}" class="p-3 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 hover:border-brand-500 hover:shadow-md transition flex flex-col items-center text-center gap-2 group">
              <div class="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-500 group-hover:bg-brand-500 group-hover:text-white flex items-center justify-center transition">
                <i data-lucide="${cat.icon}" class="w-5 h-5"></i>
              </div>
              <span class="text-xs font-semibold leading-tight line-clamp-2">${lang === 'en' ? cat.nameEn : cat.name}</span>
              <span class="text-[10px] text-zinc-400">${count} activos</span>
            </a>
          `;
        }).join('')}
      </div>
    </section>

    ${sectionGrid(t('endingSoon', lang), 'Cuenta regresiva en vivo con protección Anti-Sniping automática (+60s).', endingSoon, '#/catalogo?sort=ending', '<span class="px-2 py-0.5 rounded-full bg-red-500/15 text-red-500 text-xs font-bold animate-pulse">LIVE</span>')}
    ${sectionGrid(t('bestDeals', lang), 'Los mayores descuentos porcentuales verificados frente al precio retail.', bestDeals, '#/catalogo?sort=savings')}
    ${vipLots.length ? sectionGrid(t('vipSection', lang), 'Lotes de alto valor, tecnología flagship y pallets corporativos seleccionados.', vipLots, '#/catalogo?vip=1', '<span class="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-brand-500 text-white text-xs font-extrabold">VIP</span>') : ''}
    ${sectionGrid(t('popular', lang), 'Lotes con mayor actividad de postores y visitas hoy.', popular, '#/catalogo?sort=popular')}
    ${sectionGrid(t('newArrivals', lang), 'Inventario recién inspeccionado y habilitado para pujas.', newArrivals, '#/catalogo?sort=newest')}
    ${sectionGrid(t('recommended', lang), `Personalizado según tus marcas seguidas (${(user?.brandAlerts || []).join(', ') || 'Destacados'}).`, recList, '#/catalogo')}

    <!-- Reference Participating Companies (Demo Compliance) -->
    <section class="max-w-7xl mx-auto px-4 mt-16">
      <div class="rounded-3xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 class="font-display font-bold text-2xl">${t('demoCompanies', lang)}</h2>
            <p class="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Ejemplos referenciales de origen de inventario. No representan acuerdos vigentes ni integraciones automáticas activas; operamos exclusivamente mediante proveedores autorizados.
            </p>
          </div>
          <span class="px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold">
            Catálogo Referencial Demo
          </span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          ${ORIGIN_COMPANIES.map(c => `
            <a href="#/catalogo?origin=${encodeURIComponent(c.name)}" class="p-3.5 rounded-2xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 hover:border-brand-500 transition text-center">
              <div class="font-display font-bold text-sm">${escapeHtml(c.name.replace(' (Demo)', ''))}</div>
              <div class="text-[10px] text-zinc-500 mt-0.5">${escapeHtml(c.sector)}</div>
              <span class="inline-block mt-2 px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold">Lote Demo</span>
            </a>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section class="max-w-7xl mx-auto px-4 mt-16">
      <h2 class="font-display font-bold text-2xl sm:text-3xl text-center mb-8">${t('howItWorks', lang)}</h2>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-5">
        ${[
          { step: '01', icon: 'shield-check', title: 'Origen e Inspección', desc: 'Proveedores corporativos autorizados cargan excedentes, devoluciones clasificadas y pallets con certificado digital.' },
          { step: '02', icon: 'gavel', title: 'Puja en Tiempo Real', desc: 'Participa en subastas tradicionales, con precio de reserva o compra inmediata con motor inmutable y Anti-Sniping.' },
          { step: '03', icon: 'credit-card', title: 'Pago Seguro Sandbox', desc: 'Liquida con tarjeta tokenizada, PayPal o pasarelas locales (PayPhone, Datafast, PSE, SPEI, Yape, Webpay).' },
          { step: '04', icon: 'truck', title: 'Logística Trazable', desc: 'Sigue tu despacho paso a paso (Pagado → Empacado → En tránsito → Entregado) con protección al comprador.' },
        ].map(s => `
          <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 relative">
            <span class="text-4xl font-display font-black text-brand-500/15 absolute top-4 right-5">${s.step}</span>
            <div class="w-11 h-11 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center mb-4">
              <i data-lucide="${s.icon}" class="w-5 h-5"></i>
            </div>
            <h3 class="font-bold text-base mb-1.5">${s.title}</h3>
            <p class="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">${s.desc}</p>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

export function bindHomeEvents() {
  const form = document.getElementById('hero-search-form');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const q = document.getElementById('hero-search-input')?.value?.trim() || '';
      window.location.hash = q ? `#/catalogo?q=${encodeURIComponent(q)}` : '#/catalogo';
    };
  }
}
