import { CATEGORIES } from '../data/seedData.js';
import { getState, saveState } from '../services/storageService.js';
import { formatMoney, escapeHtml } from '../utils/formatters.js';
import { showToast } from '../services/notificationService.js';

let volChart = null;
let catChart = null;

export function renderAdminView(state) {
  const region = state.settings.region;
  const activeAuctions = state.auctions.filter(a => a.status === 'active');
  const pendingAuctions = state.auctions.filter(a => a.status === 'pending_approval');
  const soldAuctions = state.auctions.filter(a => a.status === 'sold');
  const totalAuctionedVol = state.auctions.reduce((s, a) => s + a.currentPrice, 0) + 185400;
  const totalCommRate = (state.settings.buyerCommissionPct + state.settings.sellerCommissionPct) / 100;
  const platformRevenue = totalAuctionedVol * totalCommRate;
  const activeUsers = state.users.filter(u => u.status === 'active').length;
  const activeCompanies = state.companies.filter(c => c.kycStatus === 'verified').length;
  const convRate = ((soldAuctions.length + 34) / (state.auctions.length + 42) * 100).toFixed(1);

  return `
    <div class="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-brand-500">Dashboard Ejecutivo</span>
          <h1 class="font-display font-bold text-3xl">Panel de Administración LIQUIDEX</h1>
        </div>
        <div class="text-xs text-zinc-500">Comisión combinada actual: <strong class="text-brand-500">${(state.settings.buyerCommissionPct + state.settings.sellerCommissionPct).toFixed(1)}%</strong></div>
      </div>

      <!-- Executive KPIs -->
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        ${[
          { lbl: 'Volumen Subastado', val: formatMoney(totalAuctionedVol, region), color: 'text-brand-500' },
          { lbl: 'Ingresos Plataforma', val: formatMoney(platformRevenue, region), color: 'text-emerald-500' },
          { lbl: 'Usuarios Activos', val: activeUsers, color: 'text-zinc-900 dark:text-white' },
          { lbl: 'Subastas Activas', val: activeAuctions.length, color: 'text-sky-500' },
          { lbl: 'Productos Vendidos', val: soldAuctions.length + 34, color: 'text-zinc-900 dark:text-white' },
          { lbl: 'Empresas Activas', val: activeCompanies, color: 'text-amber-500' },
          { lbl: 'Tasa Conversión', val: convRate + '%', color: 'text-emerald-500' },
        ].map(k => `
          <div class="p-4 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
            <div class="text-[11px] text-zinc-500 mb-1">${k.lbl}</div>
            <div class="font-display font-bold text-lg tabular-nums ${k.color}">${k.val}</div>
          </div>
        `).join('')}
      </div>

      <!-- Interactive Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
          <h3 class="font-display font-bold text-base mb-4">Volumen Subastado e Ingresos por Comisiones (USD)</h3>
          <div class="h-64"><canvas id="admin-vol-chart"></canvas></div>
        </div>
        <div class="lg:col-span-4 p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
          <h3 class="font-display font-bold text-base mb-4">Lotes Activos por Categoría</h3>
          <div class="h-64"><canvas id="admin-cat-chart"></canvas></div>
        </div>
      </div>

      <!-- Dynamic Commission & Categories Config -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
          <h2 class="font-display font-bold text-lg mb-2">Comisiones Dinámicas de Plataforma</h2>
          <p class="text-xs text-zinc-500 mb-4">Al guardar, se recalculan automáticamente los ingresos, el checkout y la calculadora en toda la app.</p>
          <form id="admin-comm-form" class="space-y-3 text-xs">
            <div>
              <label class="block font-semibold mb-1">Comisión Comprador (%)</label>
              <input name="buyerPct" type="number" step="0.5" min="0" max="30" value="${state.settings.buyerCommissionPct}" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Comisión Vendedor (%)</label>
              <input name="sellerPct" type="number" step="0.5" min="0" max="30" value="${state.settings.sellerCommissionPct}" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Tarifa Publicación Destacada (USD)</label>
              <input name="featuredFee" type="number" step="1" min="0" value="${state.settings.featuredFeeUsd}" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold transition">
              Guardar y Recalcular Plataforma
            </button>
          </form>
        </div>

        <div class="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
          <h2 class="font-display font-bold text-lg mb-2">Gestión Dinámica de las 13 Categorías</h2>
          <p class="text-xs text-zinc-500 mb-4">Habilita o deshabilita categorías visibles en el marketplace en tiempo real.</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            ${CATEGORIES.map(c => {
              const on = state.settings.enabledCategories.includes(c.id);
              return `
                <label class="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 cursor-pointer">
                  <span class="font-medium truncate">${escapeHtml(c.name)}</span>
                  <input type="checkbox" data-toggle-cat="${c.id}" ${on ? 'checked' : ''} class="accent-brand-500" />
                </label>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Product Moderation & Company KYC -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
          <h2 class="font-display font-bold text-lg mb-4">Moderación de Productos (${pendingAuctions.length} pendientes)</h2>
          ${pendingAuctions.length === 0 ? `<p class="text-xs text-zinc-500">No hay productos pendientes de aprobación.</p>` : pendingAuctions.map(p => `
            <div class="p-3.5 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-3 mb-2">
              <div class="min-w-0">
                <div class="font-bold text-xs truncate">${escapeHtml(p.title)}</div>
                <div class="text-[11px] text-zinc-500">${escapeHtml(p.brand)} · Inicial: ${formatMoney(p.startPrice, region)}</div>
              </div>
              <div class="flex gap-1.5 shrink-0">
                <button data-mod-act="active" data-pid="${p.id}" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">Aprobar</button>
                <button data-mod-act="rejected" data-pid="${p.id}" class="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold">Rechazar</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
          <h2 class="font-display font-bold text-lg mb-4">Aprobación KYC de Empresas</h2>
          <div class="space-y-2.5 text-xs">
            ${state.companies.map(c => `
              <div class="p-3 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-2">
                <div>
                  <div class="font-bold">${escapeHtml(c.name)}</div>
                  <div class="text-[11px] text-zinc-500">RUC/NIT: ${escapeHtml(c.ruc)} · ${escapeHtml(c.city)}</div>
                </div>
                ${c.kycStatus === 'verified'
                  ? `<span class="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 font-bold">Verificada</span>`
                  : `<button data-approve-kyc="${c.id}" class="px-3 py-1 rounded-lg bg-brand-500 text-white font-bold">Aprobar KYC</button>`}
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Users Moderation & Disputes -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
          <h2 class="font-display font-bold text-lg mb-4">Gestión de Usuarios y Antifraude</h2>
          <div class="space-y-2 text-xs">
            ${state.users.map(u => `
              <div class="p-3 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-2">
                <div>
                  <div class="font-bold">${escapeHtml(u.name)} <span class="text-zinc-400 font-normal">(${escapeHtml(u.role)})</span></div>
                  <div class="text-[11px] text-zinc-500">${escapeHtml(u.email)} · ★ ${u.reputation}</div>
                </div>
                <button data-toggle-user="${u.id}" class="px-3 py-1 rounded-lg font-bold ${u.status === 'active' ? 'bg-red-500/15 text-red-500 hover:bg-red-500 hover:text-white' : 'bg-emerald-500/15 text-emerald-600 hover:bg-emerald-600 hover:text-white'} transition">
                  ${u.status === 'active' ? 'Suspender' : 'Activar'}
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
          <h2 class="font-display font-bold text-lg mb-4">Disputas, Reclamos y Reembolsos</h2>
          <div class="space-y-2.5 text-xs">
            ${state.disputes.map(d => `
              <div class="p-3.5 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 space-y-1.5">
                <div class="flex justify-between font-bold">
                  <span>${escapeHtml(d.id)} · ${escapeHtml(d.itemTitle)}</span>
                  <span class="text-brand-500">${formatMoney(d.amountUsd, region)}</span>
                </div>
                <p class="text-zinc-500">${escapeHtml(d.buyerName)}: ${escapeHtml(d.reason)}</p>
                <div class="flex items-center justify-between pt-1">
                  <span class="uppercase font-bold text-[10px] px-2 py-0.5 rounded ${d.status === 'open' ? 'bg-amber-500/15 text-amber-500' : 'bg-emerald-500/15 text-emerald-500'}">${escapeHtml(d.status)}</span>
                  ${d.status === 'open' ? `
                    <div class="flex gap-1.5">
                      <button data-dispute-act="refunded" data-did="${d.id}" class="px-2.5 py-1 rounded bg-red-600 text-white font-bold">Reembolsar</button>
                      <button data-dispute-act="resolved" data-did="${d.id}" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">Resolver</button>
                    </div>
                  ` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

export function bindAdminEvents(state, rerender) {
  const isDark = document.documentElement.classList.contains('dark');
  const txtCol = isDark ? '#A1A1AA' : '#52525B';
  const gridCol = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

  const ctx1 = document.getElementById('admin-vol-chart');
  if (ctx1 && typeof Chart !== 'undefined') {
    if (volChart) volChart.destroy();
    const rate = (state.settings.buyerCommissionPct + state.settings.sellerCommissionPct) / 100;
    const months = ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const vols = [24500, 31200, 38900, 46400, 54800, Math.round(state.auctions.reduce((s, a) => s + a.currentPrice, 0) + 42000)];
    volChart = new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [
          { label: 'Volumen Subastado (USD)', data: vols, backgroundColor: '#FF5A1F', borderRadius: 8 },
          { label: 'Ingresos Comisión (USD)', data: vols.map(v => Math.round(v * rate)), backgroundColor: '#10B981', borderRadius: 8 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: txtCol } } },
        scales: { x: { ticks: { color: txtCol }, grid: { display: false } }, y: { ticks: { color: txtCol }, grid: { color: gridCol } } },
      },
    });
  }

  const ctx2 = document.getElementById('admin-cat-chart');
  if (ctx2 && typeof Chart !== 'undefined') {
    if (catChart) catChart.destroy();
    const counts = {};
    state.auctions.filter(a => a.status === 'active').forEach(a => { counts[a.category] = (counts[a.category] || 0) + 1; });
    const entries = Object.entries(counts).slice(0, 6);
    catChart = new Chart(ctx2, {
      type: 'doughnut',
      data: {
        labels: entries.map(([k]) => k),
        datasets: [{ data: entries.map(([, v]) => v), backgroundColor: ['#FF5A1F', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'], borderWidth: 0 }],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: txtCol, boxWidth: 10, font: { size: 11 } } } } },
    });
  }

  const commForm = document.getElementById('admin-comm-form');
  if (commForm) {
    commForm.onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(commForm);
      const st = getState();
      st.settings.buyerCommissionPct = Number(fd.get('buyerPct'));
      st.settings.sellerCommissionPct = Number(fd.get('sellerPct'));
      st.settings.featuredFeeUsd = Number(fd.get('featuredFee'));
      saveState(st);
      showToast({ title: 'Comisiones Actualizadas', message: 'Precios, checkout e ingresos recalculados en toda la app.', type: 'success' });
      rerender();
    };
  }

  document.querySelectorAll('[data-toggle-cat]').forEach(cb => {
    cb.onchange = () => {
      const st = getState();
      const id = cb.dataset.toggleCat;
      if (cb.checked && !st.settings.enabledCategories.includes(id)) st.settings.enabledCategories.push(id);
      if (!cb.checked) st.settings.enabledCategories = st.settings.enabledCategories.filter(x => x !== id);
      saveState(st);
      rerender();
    };
  });

  document.querySelectorAll('[data-mod-act]').forEach(btn => {
    btn.onclick = () => {
      const st = getState();
      const p = st.auctions.find(x => x.id === btn.dataset.pid);
      if (p) {
        p.status = btn.dataset.modAct;
        saveState(st);
        showToast({ title: 'Moderación Aplicada', message: `Lote marcado como ${p.status}.`, type: 'info' });
        rerender();
      }
    };
  });

  document.querySelectorAll('[data-approve-kyc]').forEach(btn => {
    btn.onclick = () => {
      const st = getState();
      const c = st.companies.find(x => x.id === btn.dataset.approveKyc);
      if (c) { c.kycStatus = 'verified'; saveState(st); showToast({ title: 'KYC Aprobado', message: `${c.name} ya puede liquidar lotes.`, type: 'success' }); rerender(); }
    };
  });

  document.querySelectorAll('[data-toggle-user]').forEach(btn => {
    btn.onclick = () => {
      const st = getState();
      const u = st.users.find(x => x.id === btn.dataset.toggleUser);
      if (u && u.role !== 'admin') {
        u.status = u.status === 'active' ? 'suspended' : 'active';
        saveState(st);
        showToast({ title: 'Estado de Usuario', message: `${u.name} ahora está ${u.status}.`, type: 'warning' });
        rerender();
      }
    };
  });

  document.querySelectorAll('[data-dispute-act]').forEach(btn => {
    btn.onclick = () => {
      const st = getState();
      const d = st.disputes.find(x => x.id === btn.dataset.did);
      if (d) { d.status = btn.dataset.disputeAct; saveState(st); showToast({ title: 'Disputa Actualizada', message: `Caso ${d.id}: ${d.status}.`, type: 'success' }); rerender(); }
    };
  });
}
