import { getState, saveState } from '../services/storageService.js';
import { getCurrentUser } from '../services/authService.js';
import { calculateOrderTotals } from '../services/regionService.js';
import { formatMoney, escapeHtml } from '../utils/formatters.js';
import { pushNotification, showToast } from '../services/notificationService.js';

export function renderCheckoutView(state, orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) {
    return `<div class="max-w-2xl mx-auto px-4 py-16 text-center"><h2 class="font-display font-bold text-2xl mb-3">Pedido no encontrado</h2><a href="#/comprador" class="px-5 py-2.5 rounded-xl bg-brand-500 text-white text-sm font-bold">Ir a Mi Panel</a></div>`;
  }
  const user = getCurrentUser();
  const regionCode = state.settings.region;
  const calc = calculateOrderTotals(order.winningBid, order.weightKg || 2.0, 1.0);

  return `
    <div class="max-w-5xl mx-auto px-4 py-8">
      <div class="mb-6">
        <span class="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-bold">Entorno de Pago Sandbox · Simulación Tokenizada</span>
        <h1 class="font-display font-bold text-3xl mt-2">Checkout y Logística · ${escapeHtml(order.id)}</h1>
      </div>

      <form id="checkout-form" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 space-y-5">
          <!-- Address & Shipping -->
          <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <h2 class="font-display font-bold text-lg">1. Dirección y Operador Logístico (${calc.region.flag} ${calc.region.name})</h2>
            <div>
              <label class="block text-xs font-semibold mb-1">Dirección de entrega</label>
              <input name="address" required value="${escapeHtml(order.shippingAddress || user.addresses?.[0]?.street || 'Av. Amazonas N34-120, Quito')}" class="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-sm" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold mb-1">Zona de entrega (calcula envío)</label>
                <select id="chk-zone" name="zone" class="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold">
                  <option value="1.0">Ciudad Principal (Tarifa Base)</option>
                  <option value="1.35">Provincia / Zona Extendida (+35%)</option>
                  <option value="0.0">Retiro en Bodega del Vendedor ($0)</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold mb-1">Operador de envío</label>
                <select name="carrier" class="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold">
                  ${calc.region.carriers.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>

          <!-- Payment Methods -->
          <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <h2 class="font-display font-bold text-lg">2. Método de Pago (Tokenizado — Sin almacenar datos reales)</h2>
            <div class="space-y-2.5 text-xs">
              ${calc.region.localPayments.map((lp, idx) => `
                <label class="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-brand-500 cursor-pointer">
                  <input type="radio" name="paymentMethod" value="${escapeHtml(lp.name)}" ${idx === 0 ? 'checked' : ''} class="mt-0.5 accent-brand-500" />
                  <div><div class="font-bold">${escapeHtml(lp.name)}</div><div class="text-zinc-500">${escapeHtml(lp.desc)}</div></div>
                </label>
              `).join('')}
              <label class="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-brand-500 cursor-pointer">
                <input type="radio" name="paymentMethod" value="Tarjeta Crédito/Débito (Tokenizada)" class="mt-0.5 accent-brand-500" />
                <div><div class="font-bold">Tarjeta Visa / Mastercard (Simulación Tokenizada)</div><div class="text-zinc-500">Token de prueba: <code>tok_sandbox_4242</code> — No se solicitan ni guardan PAN/CVV reales.</div></div>
              </label>
              <label class="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-brand-500 cursor-pointer">
                <input type="radio" name="paymentMethod" value="PayPal Sandbox" class="mt-0.5 accent-brand-500" />
                <div><div class="font-bold">PayPal Express (Sandbox)</div><div class="text-zinc-500">Protección al comprador en dólares internacionales.</div></div>
              </label>
              <label class="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-brand-500 cursor-pointer">
                <input type="radio" name="paymentMethod" value="Transferencia Bancaria Verificada" class="mt-0.5 accent-brand-500" />
                <div><div class="font-bold">Transferencia Bancaria Corporativa</div><div class="text-zinc-500">Ideal para lotes mayoristas y pallets B2B.</div></div>
              </label>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-5">
          <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 space-y-4 sticky top-24">
            <div class="flex items-center gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-700">
              <img src="${order.auctionImage}" class="w-16 h-12 rounded-lg object-cover bg-obsidian-900" />
              <div class="min-w-0">
                <div class="font-bold text-sm truncate">${escapeHtml(order.auctionTitle)}</div>
                <div class="text-xs text-zinc-500">Peso estimado: ${order.weightKg || 2}kg</div>
              </div>
            </div>

            <div id="checkout-breakdown" class="space-y-2 text-xs">
              <div class="flex justify-between"><span>Subtotal adjudicación</span><strong class="tabular-nums">${formatMoney(calc.subtotalUsd, regionCode)}</strong></div>
              <div class="flex justify-between"><span>Comisión plataforma (${calc.buyerCommPct.toFixed(1)}%)</span><span class="tabular-nums">${formatMoney(calc.commissionUsd, regionCode)}</span></div>
              <div class="flex justify-between"><span>${calc.taxLabel}</span><span class="tabular-nums">${formatMoney(calc.taxUsd, regionCode)}</span></div>
              <div class="flex justify-between"><span>Envío calculado</span><span id="chk-ship-val" class="tabular-nums">${formatMoney(calc.shippingUsd, regionCode)}</span></div>
              <div class="flex justify-between text-base font-extrabold pt-3 border-t border-zinc-200 dark:border-zinc-700">
                <span>Total a pagar</span>
                <span id="chk-total-val" class="text-brand-500 tabular-nums">${formatMoney(calc.totalUsd, regionCode)}</span>
              </div>
            </div>

            <button type="submit" class="w-full py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-sm transition shadow-lg shadow-brand-500/25">
              Confirmar Pago Simulado →
            </button>
            <p class="text-[11px] text-center text-zinc-400">Transacción 100% simulada para pruebas de demostración. No se realiza ningún cargo real.</p>
          </div>
        </div>
      </form>
    </div>
  `;
}

export function bindCheckoutEvents(state, orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;

  const zoneSel = document.getElementById('chk-zone');
  if (zoneSel) {
    zoneSel.onchange = () => {
      const mult = Number(zoneSel.value);
      const calc = calculateOrderTotals(order.winningBid, order.weightKg || 2.0, mult);
      const reg = state.settings.region;
      document.getElementById('chk-ship-val').textContent = formatMoney(calc.shippingUsd, reg);
      document.getElementById('chk-total-val').textContent = formatMoney(calc.totalUsd, reg);
    };
  }

  const form = document.getElementById('checkout-form');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const mult = Number(fd.get('zone') || 1.0);
      const calc = calculateOrderTotals(order.winningBid, order.weightKg || 2.0, mult);
      const st = getState();
      const target = st.orders.find(o => o.id === orderId);
      if (!target) return;

      target.status = 'paid';
      target.shippingAddress = fd.get('address');
      target.shippingCarrier = fd.get('carrier');
      target.paymentMethod = fd.get('paymentMethod');
      target.subtotalUsd = calc.subtotalUsd;
      target.commissionUsd = calc.commissionUsd;
      target.taxUsd = calc.taxUsd;
      target.shippingUsd = calc.shippingUsd;
      target.totalUsd = calc.totalUsd;
      target.trackingCode = `LQ-${st.settings.region}-${Math.floor(100000 + Math.random() * 899999)}`;
      const paidStep = target.timeline.find(t => t.step === 'Pagado');
      if (paidStep) { paidStep.done = true; paidStep.date = new Date().toLocaleString('es-EC'); }

      const u = st.users.find(x => x.id === st.currentUserId);
      if (u) { u.completedDeals += 1; u.totalSpentUsd += calc.subtotalUsd; }

      saveState(st);
      pushNotification({
        userId: st.currentUserId, type: 'payment', title: '¡Pago Sandbox Aprobado!',
        message: `Pedido ${target.id} pagado con ${target.paymentMethod}. Guía preliminar: ${target.trackingCode}.`,
        channel: 'Push + Email (Simulado)', link: '#/comprador',
      });
      showToast({ title: 'Pago Exitoso', message: 'Redirigiendo al seguimiento logístico...', type: 'success' });
      window.location.hash = '#/comprador';
    };
  }
}
