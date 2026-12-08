import { formatMoney, calcSavingsPct, formatCountdown, escapeHtml, getModalityLabel, getModalityBadgeClass, getConditionBadgeClass } from '../utils/formatters.js';
import { t } from '../utils/i18n.js';

export function renderProductCard(a, state) {
  const region = state.settings.region;
  const lang = state.settings.lang;
  const savings = calcSavingsPct(a.retailPrice, a.currentPrice);
  const cd = formatCountdown(a.endTime);
  const currentUser = state.users.find(u => u.id === state.currentUserId);
  const isFav = currentUser?.favorites?.includes(a.id);
  const uniqueBidders = new Set(a.bids.map(b => b.userId)).size;
  const reserveMet = a.modality === 'reserva' && a.currentPrice >= (a.reservePrice || 0);

  return `
    <article class="auction-card group bg-white dark:bg-obsidian-800 border border-zinc-200/90 dark:border-zinc-800 rounded-2xl overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:border-brand-500/50">
      <div class="relative aspect-[16/11] bg-obsidian-900 overflow-hidden">
        <a href="#/subasta/${a.id}" class="block w-full h-full">
          <img src="${escapeHtml(a.image)}" alt="${escapeHtml(a.title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        </a>
        <!-- Top Badges -->
        <div class="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2 pointer-events-none">
          <div class="flex flex-wrap gap-1.5">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-black/75 text-amber-400 border border-amber-500/40 backdrop-blur-sm">
              ${t('demoTag', lang)}
            </span>
            ${a.isVip ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-amber-500 to-brand-500 text-white shadow">VIP</span>` : ''}
          </div>
          <button data-fav-id="${a.id}" class="pointer-events-auto w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition" title="Favorito">
            <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-brand-500 text-brand-500' : ''}"></i>
          </button>
        </div>
        <!-- Savings + Timer Bottom Bar -->
        <div class="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <span class="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-brand-500 text-white shadow-lg">
            -${savings}% ${t('savings', lang)}
          </span>
          <span data-countdown="${a.endTime}" data-auction-id="${a.id}" class="tabular-nums px-2.5 py-1 rounded-lg text-xs font-bold backdrop-blur-md border ${cd.snipeZone ? 'bg-amber-500 text-black border-amber-300 snipe-pulse' : cd.urgent ? 'bg-red-600/90 text-white border-red-400/50' : 'bg-black/75 text-white border-white/15'}">
            ${cd.text}
          </span>
        </div>
      </div>

      <div class="p-4 flex-1 flex flex-col">
        <div class="flex items-center justify-between gap-2 text-[11px] mb-1.5">
          <span class="font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 truncate">${escapeHtml(a.brand)}</span>
          <span class="text-zinc-500 dark:text-zinc-400 truncate">${escapeHtml(a.originCompany)}</span>
        </div>

        <a href="#/subasta/${a.id}" class="font-bold text-sm sm:text-[15px] leading-snug text-zinc-900 dark:text-white group-hover:text-brand-500 transition line-clamp-2 min-h-[2.5rem]">
          ${escapeHtml(a.title)}
        </a>

        <div class="flex flex-wrap gap-1.5 mt-2.5">
          <span class="px-2 py-0.5 rounded-md text-[11px] font-medium border ${getConditionBadgeClass(a.condition)}">${escapeHtml(a.condition)}</span>
          <span class="px-2 py-0.5 rounded-md text-[11px] font-medium border ${getModalityBadgeClass(a.modality)}">
            ${getModalityLabel(a.modality)}${a.modality === 'reserva' ? (reserveMet ? ' ✓' : ' ·') : ''}
          </span>
        </div>

        <div class="mt-3.5 pt-3 border-t border-zinc-100 dark:border-zinc-800 grid grid-cols-2 gap-2 items-end">
          <div>
            <div class="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <span>${t('retailEst', lang)}:</span>
              <span class="line-through tabular-nums">${formatMoney(a.retailPrice, region)}</span>
            </div>
            <div class="text-[11px] text-zinc-500 dark:text-zinc-400">
              ${t('startPrice', lang)}: <span class="tabular-nums font-medium">${formatMoney(a.startPrice, region)}</span>
            </div>
          </div>
          <div class="text-right">
            <div class="text-[11px] text-zinc-500 dark:text-zinc-400">${t('currentBid', lang)}</div>
            <div class="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white tabular-nums">
              ${formatMoney(a.currentPrice, region)}
            </div>
          </div>
        </div>

        <div class="mt-3 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span class="inline-flex items-center gap-1">
            <i data-lucide="gavel" class="w-3.5 h-3.5 text-brand-500"></i>
            <strong class="text-zinc-800 dark:text-zinc-200">${a.bids.length}</strong> ${t('bids', lang)} · ${uniqueBidders} postores
          </span>
          <span class="truncate max-w-[110px]">${escapeHtml(a.location)}</span>
        </div>

        <div class="mt-3.5 flex gap-2">
          <a href="#/subasta/${a.id}" class="flex-1 text-center py-2 px-3 rounded-xl bg-obsidian-900 dark:bg-brand-500 hover:bg-brand-500 dark:hover:bg-brand-600 text-white font-semibold text-xs transition">
            ${t('placeBid', lang)}
          </a>
          ${a.modality === 'buy_now' && a.buyNowPrice ? `
            <a href="#/subasta/${a.id}" class="py-2 px-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-bold text-xs tabular-nums transition" title="Compra Inmediata">
              ${formatMoney(a.buyNowPrice, region)}
            </a>
          ` : ''}
        </div>
      </div>
    </article>
  `;
}
