import { formatMoney, calcSavingsPct, formatCountdown, formatTimestamp, escapeHtml, getModalityLabel, getConditionBadgeClass } from '../utils/formatters.js';
import { placeBid, executeBuyNow } from '../services/auctionEngine.js';
import { getCurrentUser } from '../services/authService.js';
import { getState, saveState } from '../services/storageService.js';
import { showToast } from '../services/notificationService.js';
import { openCertificateModal } from '../components/modals.js';
import { renderProductCard } from '../components/productCard.js';
import { calculateOrderTotals } from '../services/regionService.js';

let priceChartInstance = null;

export function renderAuctionDetailView(state, auctionId) {
  const a = state.auctions.find(x => x.id === auctionId);
  if (!a) {
    return `<div class="max-w-3xl mx-auto px-4 py-16 text-center"><h2 class="font-display font-bold text-2xl mb-3">Subasta no encontrada</h2><a href="#/catalogo" class="px-5 py-2.5 rounded-xl bg-brand-500 text-white text-sm font-bold">Volver al catálogo</a></div>`;
  }

  const region = state.settings.region;
  const user = getCurrentUser();
  const cd = formatCountdown(a.endTime);
  const savings = calcSavingsPct(a.retailPrice, a.currentPrice);
  const minBid = a.bids.length === 0 ? a.startPrice : a.currentPrice + a.minIncrement;
  const reserveMet = a.modality === 'reserva' && a.currentPrice >= (a.reservePrice || 0);
  const isLeading = a.highestBidderId === user.id;
  const estTotals = calculateOrderTotals(a.currentPrice, a.weightKg);
  const related = state.auctions.filter(x => x.status === 'active' && x.id !== a.id && (x.category === a.category || x.brand === a.brand)).slice(0, 4);

  return `
    <div class="max-w-7xl mx-auto px-4 py-8">
      <!-- Breadcrumb -->
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 mb-5">
        <div class="flex items-center gap-2">
          <a href="#/" class="hover:text-brand-500">Inicio</a> /
          <a href="#/catalogo?cat=${a.category}" class="hover:text-brand-500">Catálogo</a> /
          <span class="text-zinc-800 dark:text-zinc-200 font-semibold truncate max-w-[260px]">${escapeHtml(a.title)}</span>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold">
          ${escapeHtml(a.demoLabel)}
        </span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <!-- Left Column: Visual + Cert + Chart -->
        <div class="lg:col-span-7 space-y-6">
          <div class="rounded-3xl overflow-hidden bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 relative">
            <img src="${escapeHtml(a.image)}" alt="${escapeHtml(a.title)}" class="w-full aspect-[16/11] object-cover" />
            <div class="absolute top-4 left-4 flex flex-wrap gap-2">
              <span class="px-3 py-1 rounded-lg bg-brand-500 text-white text-xs font-extrabold shadow">-${savings}% vs Retail</span>
              ${a.isVip ? `<span class="px-3 py-1 rounded-lg bg-amber-500 text-black text-xs font-extrabold shadow">LOTE VIP</span>` : ''}
            </div>
          </div>

          <!-- Specs & Provenance -->
          <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h2 class="font-display font-bold text-lg">Detalles del Lote y Procedencia</h2>
              <button id="btn-open-cert" class="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold inline-flex items-center gap-1.5 transition">
                <i data-lucide="shield-check" class="w-4 h-4"></i> Ver Certificado Digital (${escapeHtml(a.inspectionCert?.grade || 'A')})
              </button>
            </div>
            <p class="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">${escapeHtml(a.description)}</p>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
              <div class="p-3 rounded-xl bg-zinc-50 dark:bg-obsidian-900"><span class="text-zinc-500 block">Origen (Demo)</span><strong>${escapeHtml(a.originCompany)}</strong></div>
              <div class="p-3 rounded-xl bg-zinc-50 dark:bg-obsidian-900"><span class="text-zinc-500 block">Tipo Inventario</span><strong>${escapeHtml(a.originType)}</strong></div>
              <div class="p-3 rounded-xl bg-zinc-50 dark:bg-obsidian-900"><span class="text-zinc-500 block">Ubicación / Peso</span><strong>${escapeHtml(a.location)} · ${a.weightKg}kg</strong></div>
              <div class="p-3 rounded-xl bg-zinc-50 dark:bg-obsidian-900"><span class="text-zinc-500 block">Unidades</span><strong>${a.unitsCount} ud(s)</strong></div>
            </div>
          </div>

          <!-- Price History Chart -->
          <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="font-display font-bold text-base">Historial Gráfico de Precios</h3>
                <p class="text-xs text-zinc-500">Evolución desde precio estimado retail hasta las pujas en tiempo real</p>
              </div>
              <span class="text-xs font-bold text-brand-500">USD Base</span>
            </div>
            <div class="h-56"><canvas id="auction-price-chart"></canvas></div>
          </div>
        </div>

        <!-- Right Column: Live Bidding Engine -->
        <div class="lg:col-span-5 space-y-5">
          <div class="p-6 rounded-3xl bg-white dark:bg-obsidian-800 border-2 ${isLeading ? 'border-emerald-500/60' : 'border-zinc-200 dark:border-zinc-700'} shadow-xl space-y-5">
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="text-xs font-extrabold uppercase tracking-wider text-brand-500">${escapeHtml(a.brand)}</span>
                <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold border ${getConditionBadgeClass(a.condition)}">${escapeHtml(a.condition)}</span>
                <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-700">${getModalityLabel(a.modality)}</span>
              </div>
              <h1 class="font-display font-bold text-2xl leading-tight">${escapeHtml(a.title)}</h1>
            </div>

            <!-- Live Countdown & Anti-Sniping -->
            <div class="p-4 rounded-2xl bg-obsidian-950 text-white flex items-center justify-between gap-3">
              <div>
                <div class="text-[11px] uppercase tracking-wider text-zinc-400">Tiempo restante</div>
                <div data-countdown="${a.endTime}" data-auction-id="${a.id}" class="text-2xl font-display font-bold tabular-nums ${cd.snipeZone ? 'text-amber-400' : 'text-white'}">
                  ${a.status === 'sold' ? 'ADJUDICADA' : cd.text}
                </div>
                <div class="text-[11px] text-amber-400 mt-0.5">
                  🛡️ Anti-Sniping activo (+${state.settings.antiSnipingExtendSec}s en últimos ${state.settings.antiSnipingWindowSec}s) ${a.antiSnipingCount > 0 ? `· ${a.antiSnipingCount}x extendida` : ''}
                </div>
              </div>
              ${a.status === 'active' ? `
                <button id="btn-test-snipe" class="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-bold shrink-0" title="Pone el temporizador en 20s para probar el Anti-Sniping">
                  Probar 20s
                </button>
              ` : ''}
            </div>

            <!-- Current Bid + Reserve Status -->
            <div class="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800">
              <div>
                <div class="text-xs text-zinc-500">Oferta actual (${a.bids.length} pujas)</div>
                <div id="detail-current-price" class="text-3xl font-display font-extrabold text-zinc-900 dark:text-white tabular-nums">
                  ${formatMoney(a.currentPrice, region)}
                </div>
                <div class="text-[11px] text-zinc-500 mt-1">
                  Mejor postor: <strong class="${isLeading ? 'text-emerald-500' : 'text-zinc-800 dark:text-zinc-200'}">${escapeHtml(a.highestBidderAlias || 'Sin pujas')} ${isLeading ? '(Tú)' : ''}</strong>
                </div>
              </div>
              <div class="text-right flex flex-col justify-between">
                <div>
                  <div class="text-xs text-zinc-500">Precio retail est.</div>
                  <div class="text-base font-bold line-through text-zinc-400 tabular-nums">${formatMoney(a.retailPrice, region)}</div>
                </div>
                ${a.modality === 'reserva' ? `
                  <div class="inline-flex items-center justify-end gap-1 text-xs font-bold ${reserveMet ? 'text-emerald-500' : 'text-amber-500'}">
                    <span>${reserveMet ? '✓ Reserva alcanzada' : '⚠ Reserva aún no alcanzada'}</span>
                  </div>
                ` : `<div class="text-xs font-bold text-emerald-500">Sin precio de reserva</div>`}
              </div>
            </div>

            <!-- Bid Action Controls -->
            ${a.status === 'active' ? `
              <form id="bid-form" class="space-y-3">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold">Tu puja en USD (Mínimo: <strong>$${minBid}</strong> · Inc. +$${a.minIncrement})</span>
                </div>
                <div class="flex gap-2">
                  <input id="bid-amount-input" type="number" step="1" min="${minBid}" value="${minBid}" required
                    class="flex-1 px-4 py-3 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-300 dark:border-zinc-700 text-lg font-bold tabular-nums focus:outline-none focus:border-brand-500" />
                  <button type="submit" class="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-sm transition shadow-lg shadow-brand-500/25">
                    Pujar ahora
                  </button>
                </div>
                <div class="grid grid-cols-3 gap-2">
                  <button type="button" data-quick-bid="${minBid}" class="py-1.5 rounded-lg bg-zinc-100 dark:bg-obsidian-700 hover:bg-brand-500 hover:text-white text-xs font-bold transition">+$${a.minIncrement} ($${minBid})</button>
                  <button type="button" data-quick-bid="${minBid + a.minIncrement}" class="py-1.5 rounded-lg bg-zinc-100 dark:bg-obsidian-700 hover:bg-brand-500 hover:text-white text-xs font-bold transition">+$${a.minIncrement * 2} ($${minBid + a.minIncrement})</button>
                  <button type="button" data-quick-bid="${minBid + a.minIncrement * 4}" class="py-1.5 rounded-lg bg-zinc-100 dark:bg-obsidian-700 hover:bg-brand-500 hover:text-white text-xs font-bold transition">+$${a.minIncrement * 5} ($${minBid + a.minIncrement * 4})</button>
                </div>
                <div id="bid-error-box" class="hidden p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-600 dark:text-red-400 font-semibold"></div>
              </form>

              ${a.modality === 'buy_now' && a.buyNowPrice ? `
                <div class="pt-3 border-t border-zinc-200 dark:border-zinc-700">
                  <button id="btn-buy-now" class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm transition flex items-center justify-center gap-2">
                    <i data-lucide="zap" class="w-4 h-4"></i>
                    Compra Inmediata por ${formatMoney(a.buyNowPrice, region)} (Cierra la subasta)
                  </button>
                </div>
              ` : ''}
            ` : `
              <div class="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-center">
                <div class="font-bold text-emerald-700 dark:text-emerald-400">${a.status === 'sold' ? 'Subasta Adjudicada' : 'Subasta Finalizada'}</div>
                <div class="text-xs mt-1">${a.winnerId ? `Ganador: ${escapeHtml(a.highestBidderAlias)} por ${formatMoney(a.currentPrice, region)}` : 'No se cumplió la reserva o no hubo pujas.'}</div>
                ${a.winnerId === user.id ? `<a href="#/comprador" class="inline-block mt-3 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Ir a pagar mi pedido →</a>` : ''}
              </div>
            `}

            <!-- Retail Savings & Fee Calculator -->
            <div class="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
              <div class="font-bold flex items-center justify-between">
                <span>Calculadora de Ahorro y Costo Total (${estTotals.region.code})</span>
                <span class="text-emerald-600 dark:text-emerald-400">Ahorras ${formatMoney(Math.max(0, a.retailPrice - a.currentPrice), region)}</span>
              </div>
              <div class="flex justify-between text-zinc-500"><span>Oferta base</span><span class="tabular-nums">${formatMoney(estTotals.subtotalUsd, region)}</span></div>
              <div class="flex justify-between text-zinc-500"><span>Comisión plataforma (${estTotals.buyerCommPct.toFixed(1)}%)</span><span class="tabular-nums">${formatMoney(estTotals.commissionUsd, region)}</span></div>
              <div class="flex justify-between text-zinc-500"><span>${estTotals.taxLabel}</span><span class="tabular-nums">${formatMoney(estTotals.taxUsd, region)}</span></div>
              <div class="flex justify-between text-zinc-500"><span>Envío estimado (${a.weightKg}kg)</span><span class="tabular-nums">${formatMoney(estTotals.shippingUsd, region)}</span></div>
              <div class="flex justify-between font-bold text-sm pt-2 border-t border-zinc-200 dark:border-zinc-700">
                <span>Total estimado puesto en destino</span>
                <span class="tabular-nums text-brand-500">${formatMoney(estTotals.totalUsd, region)}</span>
              </div>
            </div>
          </div>

          <!-- Immutable Audit Bid History -->
          <div class="p-5 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-display font-bold text-sm">Historial Inmutable de Pujas (${a.bids.length})</h3>
              <span class="text-[10px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-700 text-zinc-500 font-mono">APPEND-ONLY LOG</span>
            </div>
            <div class="max-h-64 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
              ${[...a.bids].reverse().map((b, idx) => `
                <div class="py-2.5 flex items-center justify-between gap-2 ${idx === 0 ? 'font-bold text-zinc-900 dark:text-white' : 'text-zinc-500'}">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <span>${escapeHtml(b.bidderAlias)}</span>
                      ${idx === 0 ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 text-[10px]">Líder</span>` : ''}
                      ${b.isAutoExt ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500 text-[10px]">+60s</span>` : ''}
                    </div>
                    <div class="text-[10px] text-zinc-400 font-mono">${formatTimestamp(b.timestamp)} · ${escapeHtml(b.hash)}</div>
                  </div>
                  <div class="font-bold tabular-nums text-sm">${formatMoney(b.amount, region)}</div>
                </div>
              `).join('') || '<div class="py-6 text-center text-zinc-400">Sé el primero en pujar.</div>'}
            </div>
          </div>
        </div>
      </div>

      ${related.length ? `
        <section class="mt-14">
          <h2 class="font-display font-bold text-xl mb-5">También te puede interesar</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            ${related.map(r => renderProductCard(r, state)).join('')}
          </div>
        </section>
      ` : ''}
    </div>
  `;
}

export function bindAuctionDetailEvents(state, auctionId, rerender) {
  const a = state.auctions.find(x => x.id === auctionId);
  if (!a) return;

  // Render Chart.js price history
  const ctx = document.getElementById('auction-price-chart');
  if (ctx && typeof Chart !== 'undefined') {
    if (priceChartInstance) priceChartInstance.destroy();
    const isDark = document.documentElement.classList.contains('dark');
    priceChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: a.priceHistory.map(p => p.label),
        datasets: [{
          label: 'Precio USD',
          data: a.priceHistory.map(p => p.price),
          borderColor: '#FF5A1F',
          backgroundColor: 'rgba(255, 90, 31, 0.14)',
          borderWidth: 3,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#FF5A1F',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: isDark ? '#A1A1AA' : '#52525B', font: { size: 11 } }, grid: { display: false } },
          y: { ticks: { color: isDark ? '#A1A1AA' : '#52525B', callback: v => '$' + v }, grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' } },
        },
      },
    });
  }

  const certBtn = document.getElementById('btn-open-cert');
  if (certBtn) certBtn.onclick = () => openCertificateModal(a);

  const snipeBtn = document.getElementById('btn-test-snipe');
  if (snipeBtn) {
    snipeBtn.onclick = () => {
      const st = getState();
      const target = st.auctions.find(x => x.id === auctionId);
      if (target) {
        target.endTime = Date.now() + 20000;
        saveState(st);
        showToast({ title: 'Modo Prueba Anti-Sniping', message: 'Temporizador ajustado a 20s. ¡Puja ahora para ver la extensión +60s!', type: 'warning', channel: 'Demo' });
        rerender();
      }
    };
  }

  document.querySelectorAll('[data-quick-bid]').forEach(btn => {
    btn.onclick = () => {
      const inp = document.getElementById('bid-amount-input');
      if (inp) inp.value = btn.dataset.quickBid;
    };
  });

  const form = document.getElementById('bid-form');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const user = getCurrentUser();
      const amt = Number(document.getElementById('bid-amount-input').value);
      const errBox = document.getElementById('bid-error-box');
      const res = placeBid({ auctionId, userId: user.id, amount: amt });
      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.classList.remove('hidden');
        return;
      }
      showToast({ title: '¡Puja Registrada!', message: `Ofertaste $${amt} con registro inmutable ${res.bid.hash}.`, type: 'success', channel: 'Subasta Live' });
      rerender();
    };
  }

  const buyNowBtn = document.getElementById('btn-buy-now');
  if (buyNowBtn) {
    buyNowBtn.onclick = () => {
      const user = getCurrentUser();
      const res = executeBuyNow({ auctionId, userId: user.id });
      if (!res.ok) {
        showToast({ title: 'No disponible', message: res.error, type: 'error' });
        return;
      }
      window.location.hash = `#/checkout/${res.order.id}`;
    };
  }
}
