import { getCurrentUser } from '../services/authService.js';
import { getState, saveState } from '../services/storageService.js';
import { formatMoney, escapeHtml, formatCountdown } from '../utils/formatters.js';
import { renderProductCard } from '../components/productCard.js';
import { showToast, pushNotification } from '../services/notificationService.js';

export function renderBuyerView(state) {
  const user = getCurrentUser();
  const region = state.settings.region;

  const activeBids = state.auctions.filter(a => a.status === 'active' && a.bids.some(b => b.userId === user.id));
  const myOrders = state.orders.filter(o => o.buyerId === user.id);
  const favLots = state.auctions.filter(a => (user.favorites || []).includes(a.id));
  const ranking = [...state.users].filter(u => u.role === 'buyer').sort((a, b) => b.totalSpentUsd - a.totalSpentUsd);

  return `
    <div class="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <!-- Profile Header -->
      <div class="p-6 rounded-3xl bg-obsidian-950 text-white border border-zinc-800 flex flex-wrap items-center justify-between gap-6">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center font-display font-black text-2xl shadow-lg">
            ${escapeHtml(user.avatar)}
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h1 class="font-display font-bold text-2xl">${escapeHtml(user.name)}</h1>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold border border-amber-500/30">${escapeHtml(user.tier)}</span>
            </div>
            <p class="text-xs text-zinc-400 mt-1">${escapeHtml(user.email)} · ${escapeHtml(user.phone)} · Alias: <strong>${escapeHtml(user.alias)}</strong></p>
            <div class="flex items-center gap-3 mt-2 text-xs">
              <span class="text-emerald-400">✓ Correo y Teléfono Verificados</span>
              <span>★ ${user.reputation.toFixed(1)} Reputación</span>
              <span>${user.completedDeals} compras</span>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-3 text-center">
          <div class="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10"><div class="text-xl font-bold text-brand-400">${activeBids.length}</div><div class="text-[11px] text-zinc-400">Pujas activas</div></div>
          <div class="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10"><div class="text-xl font-bold text-emerald-400">${myOrders.length}</div><div class="text-[11px] text-zinc-400">Pedidos</div></div>
          <div class="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10"><div class="text-xl font-bold text-amber-400">${favLots.length}</div><div class="text-[11px] text-zinc-400">Favoritos</div></div>
        </div>
      </div>

      <!-- Active Bids & Orders Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 space-y-6">
          <!-- Active Bids -->
          <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
            <h2 class="font-display font-bold text-lg mb-4">Mis Pujas Activas (Ganando / Superado)</h2>
            ${activeBids.length === 0 ? `<p class="text-xs text-zinc-500">Aún no has pujado en subastas activas. <a href="#/catalogo" class="text-brand-500 font-bold underline">Explorar catálogo</a></p>` : `
              <div class="space-y-3">
                ${activeBids.map(a => {
                  const winning = a.highestBidderId === user.id;
                  return `
                    <div class="p-3.5 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
                      <img src="${a.image}" class="w-16 h-12 rounded-lg object-cover bg-obsidian-900" />
                      <div class="min-w-0 flex-1">
                        <a href="#/subasta/${a.id}" class="font-bold text-sm hover:text-brand-500 truncate block">${escapeHtml(a.title)}</a>
                        <div class="flex items-center gap-2 text-xs mt-1">
                          <span class="px-2 py-0.5 rounded font-bold ${winning ? 'bg-emerald-500/15 text-emerald-600' : 'bg-red-500/15 text-red-500'}">${winning ? '✓ Ganando' : '⚠ Superado'}</span>
                          <span class="tabular-nums font-bold">${formatMoney(a.currentPrice, region)}</span>
                          <span data-countdown="${a.endTime}" class="text-zinc-500 tabular-nums">${formatCountdown(a.endTime).text}</span>
                        </div>
                      </div>
                      <a href="#/subasta/${a.id}" class="px-3 py-1.5 rounded-lg bg-brand-500 text-white text-xs font-bold shrink-0">Pujar</a>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </div>

          <!-- Won Products, Orders & Logistics Timeline -->
          <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
            <h2 class="font-display font-bold text-lg mb-4">Productos Ganados, Pagos y Seguimiento Logístico</h2>
            <div class="space-y-4">
              ${myOrders.length === 0 ? `<p class="text-xs text-zinc-500">Todavía no tienes pedidos registrados.</p>` : myOrders.map(o => `
                <div class="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                      <img src="${o.auctionImage}" class="w-14 h-10 rounded-lg object-cover" />
                      <div>
                        <div class="text-xs font-mono text-zinc-500">${escapeHtml(o.id)} ${o.trackingCode ? `· Guía: <strong>${escapeHtml(o.trackingCode)}</strong>` : ''}</div>
                        <div class="font-bold text-sm">${escapeHtml(o.auctionTitle)}</div>
                      </div>
                    </div>
                    <div class="text-right">
                      <div class="font-extrabold text-base tabular-nums">${formatMoney(o.totalUsd || o.winningBid, region)}</div>
                      <span class="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-brand-500/15 text-brand-500">${escapeHtml(o.status)}</span>
                    </div>
                  </div>
                  <!-- Logistics Timeline -->
                  <div class="grid grid-cols-5 gap-1.5 text-center pt-2">
                    ${(o.timeline || []).map(st => `
                      <div class="p-2 rounded-lg text-[10px] border ${st.done ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold' : 'bg-zinc-100 dark:bg-obsidian-800 border-zinc-200 dark:border-zinc-700 text-zinc-400'}">
                        <div>${st.done ? '✓' : '○'} ${escapeHtml(st.step)}</div>
                      </div>
                    `).join('')}
                  </div>
                  <div class="flex flex-wrap gap-2 pt-1">
                    ${o.status === 'pending_payment' ? `<a href="#/checkout/${o.id}" class="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold">Completar Checkout Sandbox →</a>` : ''}
                    ${o.status === 'in_transit' ? `<button data-confirm-delivery="${o.id}" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Confirmar Entrega Recibida</button>` : ''}
                    ${['in_transit', 'delivered'].includes(o.status) ? `<button data-request-return="${o.id}" class="px-3.5 py-2 rounded-xl border border-red-500/40 text-red-500 hover:bg-red-500/10 text-xs font-bold">Solicitar Devolución</button>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Right Column: Smart Brand Alerts, Payments, Addresses, Ranking -->
        <div class="lg:col-span-5 space-y-6">
          <!-- Smart Brand Alerts -->
          <div class="p-5 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
            <h3 class="font-display font-bold text-base mb-1">Alertas Inteligentes por Marca</h3>
            <p class="text-xs text-zinc-500 mb-3">Recibe notificaciones instantáneas cuando se publique inventario de tus marcas favoritas.</p>
            <div class="flex flex-wrap gap-2 mb-3">
              ${(user.brandAlerts || []).map(b => `
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-400 text-xs font-bold">
                  ${escapeHtml(b)} <button data-remove-alert="${escapeHtml(b)}" class="hover:text-red-500">✕</button>
                </span>
              `).join('')}
            </div>
            <form id="brand-alert-form" class="flex gap-2">
              <input name="brand" required placeholder="Ej. Samsung, DeWalt, Nike..." class="flex-1 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs" />
              <button class="px-4 py-2 rounded-xl bg-obsidian-900 dark:bg-brand-500 text-white text-xs font-bold">Agregar</button>
            </form>
          </div>

          <!-- Addresses & Saved Payments -->
          <div class="p-5 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div>
              <h3 class="font-display font-bold text-sm mb-2">Direcciones de Envío</h3>
              <div class="space-y-2 text-xs">
                ${(user.addresses || []).map(ad => `
                  <div class="p-2.5 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700">
                    <div class="font-bold">${escapeHtml(ad.label)} (${escapeHtml(ad.city)})</div>
                    <div class="text-zinc-500">${escapeHtml(ad.street)}</div>
                  </div>
                `).join('') || '<p class="text-zinc-500">Sin direcciones guardadas.</p>'}
              </div>
              <form id="add-addr-form" class="mt-2.5 grid grid-cols-2 gap-2">
                <input name="city" required placeholder="Ciudad (ej. Cuenca)" class="px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs" />
                <input name="street" required placeholder="Dirección exacta" class="px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs" />
                <button class="col-span-2 py-1.5 rounded-lg bg-zinc-200 dark:bg-obsidian-700 hover:bg-brand-500 hover:text-white text-xs font-bold transition">+ Guardar dirección</button>
              </form>
            </div>
            <div class="pt-3 border-t border-zinc-200 dark:border-zinc-700">
              <h3 class="font-display font-bold text-sm mb-2">Métodos de Pago Tokenizados (Sandbox)</h3>
              <div class="space-y-2 text-xs">
                ${(user.savedPayments || []).map(p => `
                  <div class="p-2.5 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 flex justify-between">
                    <span><strong>${escapeHtml(p.brand)}</strong> •••• ${escapeHtml(p.last4)}</span>
                    <span class="text-zinc-400 font-mono text-[10px]">${escapeHtml(p.token)}</span>
                  </div>
                `).join('') || '<p class="text-zinc-500">Agrega un método al realizar tu primer checkout.</p>'}
              </div>
            </div>
          </div>

          <!-- Buyer Ranking -->
          <div class="p-5 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
            <h3 class="font-display font-bold text-base mb-3">🏆 Ranking de Compradores</h3>
            <div class="space-y-2 text-xs">
              ${ranking.slice(0, 5).map((r, i) => `
                <div class="flex items-center justify-between p-2.5 rounded-xl ${r.id === user.id ? 'bg-brand-500/10 border border-brand-500/30' : 'bg-zinc-50 dark:bg-obsidian-900'}">
                  <div class="flex items-center gap-2.5">
                    <span class="w-6 h-6 rounded-full bg-obsidian-900 text-white font-bold flex items-center justify-center text-[11px]">#${i + 1}</span>
                    <div>
                      <div class="font-bold">${escapeHtml(r.alias)}</div>
                      <div class="text-[10px] text-zinc-500">★ ${r.reputation} · ${r.completedDeals} adjudicaciones</div>
                    </div>
                  </div>
                  <span class="font-extrabold tabular-nums">${formatMoney(r.totalSpentUsd, region)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Favorites -->
      ${favLots.length ? `
        <section>
          <h2 class="font-display font-bold text-xl mb-4">Mis Subastas Favoritas (${favLots.length})</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            ${favLots.map(a => renderProductCard(a, state)).join('')}
          </div>
        </section>
      ` : ''}
    </div>
  `;
}

export function bindBuyerEvents(rerender) {
  const alertForm = document.getElementById('brand-alert-form');
  if (alertForm) {
    alertForm.onsubmit = (e) => {
      e.preventDefault();
      const brand = new FormData(alertForm).get('brand')?.trim();
      if (!brand) return;
      const st = getState();
      const u = st.users.find(x => x.id === st.currentUserId);
      if (u && !u.brandAlerts.includes(brand)) {
        u.brandAlerts.push(brand);
        saveState(st);
        showToast({ title: 'Alerta Creada', message: `Te avisaremos de nuevos lotes de ${brand}.`, type: 'success' });
        rerender();
      }
    };
  }

  document.querySelectorAll('[data-remove-alert]').forEach(btn => {
    btn.onclick = () => {
      const st = getState();
      const u = st.users.find(x => x.id === st.currentUserId);
      if (u) {
        u.brandAlerts = u.brandAlerts.filter(b => b !== btn.dataset.removeAlert);
        saveState(st);
        rerender();
      }
    };
  });

  const addrForm = document.getElementById('add-addr-form');
  if (addrForm) {
    addrForm.onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(addrForm);
      const st = getState();
      const u = st.users.find(x => x.id === st.currentUserId);
      if (u) {
        u.addresses = u.addresses || [];
        u.addresses.push({ id: `addr-${Date.now()}`, label: 'Nueva Dirección', recipient: u.name, city: fd.get('city'), zone: 'Urbana', country: st.settings.region, street: fd.get('street'), isDefault: false });
        saveState(st);
        showToast({ title: 'Dirección Guardada', message: 'Disponible para tu próximo checkout.', type: 'success' });
        rerender();
      }
    };
  }

  document.querySelectorAll('[data-confirm-delivery]').forEach(btn => {
    btn.onclick = () => {
      const st = getState();
      const ord = st.orders.find(o => o.id === btn.dataset.confirmDelivery);
      if (ord) {
        ord.status = 'delivered';
        const last = ord.timeline.find(t => t.step === 'Entregado');
        if (last) { last.done = true; last.date = new Date().toLocaleString('es-EC'); }
        saveState(st);
        pushNotification({ userId: st.currentUserId, type: 'delivery', title: 'Entrega Confirmada', message: `Confirmaste recepción del pedido ${ord.id}. Fondos liberados al proveedor.` });
        rerender();
      }
    };
  });

  document.querySelectorAll('[data-request-return]').forEach(btn => {
    btn.onclick = () => {
      const st = getState();
      const ord = st.orders.find(o => o.id === btn.dataset.requestReturn);
      if (ord) {
        ord.status = 'return_requested';
        st.disputes.unshift({
          id: `DSP-${Math.floor(2000 + Math.random() * 7999)}`, orderId: ord.id,
          buyerName: getCurrentUser().name, vendorName: 'Andina Liquidaciones Corp.',
          itemTitle: ord.auctionTitle, amountUsd: ord.winningBid,
          reason: 'Solicitud de devolución iniciada por el comprador desde el panel logístico.',
          status: 'open', createdAt: Date.now(),
        });
        saveState(st);
        showToast({ title: 'Devolución Registrada', message: `Se abrió un caso de revisión para ${ord.id} en el Panel de Administración.`, type: 'warning' });
        rerender();
      }
    };
  });
}
