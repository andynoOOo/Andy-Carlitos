import { CATEGORIES, CONDITIONS, ORIGIN_COMPANIES } from '../data/seedData.js';
import { renderProductCard } from '../components/productCard.js';
import { calcSavingsPct, escapeHtml } from '../utils/formatters.js';

export function renderCatalogView(state, params) {
  const q = (params.get('q') || '').trim().toLowerCase();
  const cat = params.get('cat') || '';
  const cond = params.get('cond') || '';
  const brand = params.get('brand') || '';
  const origin = params.get('origin') || '';
  const mod = params.get('mod') || '';
  const loc = params.get('loc') || '';
  const timeF = params.get('time') || '';
  const maxP = Number(params.get('maxPrice') || 0);
  const vipOnly = params.get('vip') === '1';
  const sort = params.get('sort') || 'ending';

  const activeAll = state.auctions.filter(a => a.status === 'active' && state.settings.enabledCategories.includes(a.category));
  const brands = [...new Set(activeAll.map(a => a.brand))].sort();
  const locations = [...new Set(activeAll.map(a => a.location))].sort();

  const now = Date.now();
  let list = activeAll.filter(a => {
    if (q && !(a.title.toLowerCase().includes(q) || a.brand.toLowerCase().includes(q) || a.originCompany.toLowerCase().includes(q) || a.description.toLowerCase().includes(q))) return false;
    if (cat && a.category !== cat) return false;
    if (cond && a.condition !== cond) return false;
    if (brand && a.brand !== brand) return false;
    if (origin && a.originCompany !== origin) return false;
    if (mod && a.modality !== mod) return false;
    if (loc && a.location !== loc) return false;
    if (maxP > 0 && a.currentPrice > maxP) return false;
    if (vipOnly && !a.isVip) return false;
    if (timeF === '1h' && a.endTime - now > 3600000) return false;
    if (timeF === '24h' && a.endTime - now > 86400000) return false;
    return true;
  });

  if (sort === 'ending') list.sort((a, b) => a.endTime - b.endTime);
  else if (sort === 'price_asc') list.sort((a, b) => a.currentPrice - b.currentPrice);
  else if (sort === 'price_desc') list.sort((a, b) => b.currentPrice - a.currentPrice);
  else if (sort === 'savings') list.sort((a, b) => calcSavingsPct(b.retailPrice, b.currentPrice) - calcSavingsPct(a.retailPrice, a.currentPrice));
  else if (sort === 'popular') list.sort((a, b) => b.bids.length - a.bids.length);
  else if (sort === 'newest') list.sort((a, b) => b.createdAt - a.createdAt);

  return `
    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="font-display font-bold text-3xl">Catálogo de Subastas</h1>
          <p class="text-sm text-zinc-500 mt-1">Mostrando <strong>${list.length}</strong> de ${activeAll.length} lotes activos con filtros combinables.</p>
        </div>
        <div class="flex items-center gap-2">
          <select id="cat-sort" class="px-3 py-2 rounded-xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold">
            <option value="ending" ${sort === 'ending' ? 'selected' : ''}>Por terminar primero</option>
            <option value="savings" ${sort === 'savings' ? 'selected' : ''}>Mayor % de ahorro</option>
            <option value="popular" ${sort === 'popular' ? 'selected' : ''}>Más pujas</option>
            <option value="price_asc" ${sort === 'price_asc' ? 'selected' : ''}>Precio: menor a mayor</option>
            <option value="price_desc" ${sort === 'price_desc' ? 'selected' : ''}>Precio: mayor a menor</option>
            <option value="newest" ${sort === 'newest' ? 'selected' : ''}>Recién publicados</option>
          </select>
          <a href="#/catalogo" class="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold hover:border-brand-500">Limpiar filtros</a>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Sidebar Filters -->
        <aside class="lg:col-span-3">
          <form id="catalog-filter-form" class="p-5 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 space-y-4 sticky top-24">
            <div>
              <label class="block text-xs font-bold uppercase text-zinc-500 mb-1.5">Palabra clave</label>
              <input name="q" value="${escapeHtml(q)}" placeholder="Ej. Apple, Pallet, OLED..." class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs" />
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-zinc-500 mb-1.5">Categoría (13)</label>
              <select name="cat" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs">
                <option value="">Todas las categorías</option>
                ${CATEGORIES.filter(c => state.settings.enabledCategories.includes(c.id)).map(c => `<option value="${c.id}" ${cat === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-zinc-500 mb-1.5">Condición / Estado</label>
              <select name="cond" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs">
                <option value="">Todas las condiciones</option>
                ${CONDITIONS.map(c => `<option value="${c}" ${cond === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-zinc-500 mb-1.5">Modalidad de subasta</label>
              <select name="mod" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs">
                <option value="">Todas</option>
                <option value="tradicional" ${mod === 'tradicional' ? 'selected' : ''}>Tradicional</option>
                <option value="reserva" ${mod === 'reserva' ? 'selected' : ''}>Con precio de reserva</option>
                <option value="buy_now" ${mod === 'buy_now' ? 'selected' : ''}>Compra inmediata (Buy Now)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-zinc-500 mb-1.5">Marca</label>
              <select name="brand" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs">
                <option value="">Todas las marcas</option>
                ${brands.map(b => `<option value="${escapeHtml(b)}" ${brand === b ? 'selected' : ''}>${escapeHtml(b)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-zinc-500 mb-1.5">Empresa de origen (Demo)</label>
              <select name="origin" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs">
                <option value="">Todas</option>
                ${ORIGIN_COMPANIES.map(o => `<option value="${escapeHtml(o.name)}" ${origin === o.name ? 'selected' : ''}>${escapeHtml(o.name)}</option>`).join('')}
              </select>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-bold uppercase text-zinc-500 mb-1.5">Ubicación</label>
                <select name="loc" class="w-full px-2.5 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs">
                  <option value="">Todas</option>
                  ${locations.map(l => `<option value="${escapeHtml(l)}" ${loc === l ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-zinc-500 mb-1.5">Tiempo</label>
                <select name="time" class="w-full px-2.5 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs">
                  <option value="">Cualquiera</option>
                  <option value="1h" ${timeF === '1h' ? 'selected' : ''}>&lt; 1 hora</option>
                  <option value="24h" ${timeF === '24h' ? 'selected' : ''}>&lt; 24 horas</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-zinc-500 mb-1.5">Precio máximo USD: <span id="lbl-maxp">${maxP > 0 ? '$' + maxP : 'Sin límite'}</span></label>
              <input name="maxPrice" type="range" min="0" max="3000" step="100" value="${maxP}" class="w-full accent-brand-500"
                oninput="document.getElementById('lbl-maxp').textContent = this.value > 0 ? '$' + this.value : 'Sin límite'" />
            </div>
            <label class="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" name="vip" value="1" ${vipOnly ? 'checked' : ''} class="rounded accent-brand-500" />
              Solo Subastas VIP / Premium
            </label>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs transition">
              Aplicar filtros
            </button>
          </form>
        </aside>

        <!-- Product Grid -->
        <div class="lg:col-span-9">
          ${list.length === 0 ? `
            <div class="p-12 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 text-center">
              <p class="font-bold text-lg mb-2">Sin resultados para estos filtros</p>
              <p class="text-sm text-zinc-500 mb-4">Prueba ampliando el rango de precio o cambiando la categoría.</p>
              <a href="#/catalogo" class="inline-block px-5 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold">Ver todos los lotes</a>
            </div>
          ` : `
            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              ${list.map(a => renderProductCard(a, state)).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

export function bindCatalogEvents() {
  const apply = () => {
    const form = document.getElementById('catalog-filter-form');
    const sort = document.getElementById('cat-sort')?.value || 'ending';
    if (!form) return;
    const fd = new FormData(form);
    const qs = new URLSearchParams();
    for (const [k, v] of fd.entries()) {
      if (v && v !== '0') qs.set(k, v);
    }
    qs.set('sort', sort);
    window.location.hash = `#/catalogo?${qs.toString()}`;
  };
  const form = document.getElementById('catalog-filter-form');
  if (form) form.onsubmit = (e) => { e.preventDefault(); apply(); };
  const sortEl = document.getElementById('cat-sort');
  if (sortEl) sortEl.onchange = apply;
}
