import { REGIONS } from '../data/seedData.js';
import { getCurrentUser } from '../services/authService.js';
import { escapeHtml, formatMoney } from '../utils/formatters.js';
import { t } from '../utils/i18n.js';

export function renderNavbar(state, activeRoute) {
  const user = getCurrentUser();
  const lang = state.settings.lang;
  const region = state.settings.region;
  const unreadCount = state.notifications.filter(n => n.userId === user.id && !n.read).length;
  const isDark = document.documentElement.classList.contains('dark');

  const navLink = (hash, label, key) => {
    const active = activeRoute === key;
    return `<a href="${hash}" class="px-3 py-1.5 rounded-lg text-sm font-semibold transition ${active ? 'bg-brand-500 text-white' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'}">${label}</a>`;
  };

  return `
    <nav class="glass-nav border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <!-- Brand -->
        <a href="#/" class="flex items-center gap-2.5 shrink-0">
          <img src="./assets/favicon.svg" alt="LIQUIDEX" class="w-9 h-9 rounded-xl shadow" />
          <div class="leading-none">
            <span class="font-display font-bold text-lg tracking-tight text-zinc-900 dark:text-white">LIQUID<span class="text-brand-500">EX</span></span>
            <span class="block text-[10px] font-semibold tracking-widest uppercase text-zinc-500">Corporate Auctions</span>
          </div>
        </a>

        <!-- Predictive Global Search -->
        <div class="hidden lg:block relative flex-1 max-w-md">
          <div class="relative">
            <i data-lucide="search" class="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
            <input id="global-search-input" type="text" autocomplete="off" placeholder="${t('searchPlaceholder', lang)}"
              class="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-100 dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:border-brand-500 transition" />
          </div>
          <div id="global-search-results" class="hidden absolute left-0 right-0 mt-2 bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl shadow-2xl overflow-hidden z-50"></div>
        </div>

        <!-- Nav Links -->
        <div class="hidden md:flex items-center gap-1">
          ${navLink('#/', t('navHome', lang), 'home')}
          ${navLink('#/catalogo', t('navCatalog', lang), 'catalogo')}
          ${navLink('#/comprador', t('navBuyer', lang), 'comprador')}
          ${navLink('#/empresa', t('navVendor', lang), 'empresa')}
          ${navLink('#/admin', t('navAdmin', lang), 'admin')}
        </div>

        <!-- Right Controls -->
        <div class="flex items-center gap-1.5 sm:gap-2">
          <!-- Region Selector -->
          <select id="select-region" title="País / Moneda" class="px-2 py-1.5 rounded-lg bg-zinc-100 dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold cursor-pointer">
            ${Object.values(REGIONS).map(r => `<option value="${r.code}" ${r.code === region ? 'selected' : ''}>${r.flag} ${r.code} (${r.currency})</option>`).join('')}
          </select>

          <!-- Language Toggle -->
          <button id="btn-lang-toggle" class="px-2 py-1.5 rounded-lg bg-zinc-100 dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold uppercase hover:border-brand-500 transition" title="Idioma ES/EN">
            ${lang}
          </button>

          <!-- Theme Toggle -->
          <button id="btn-theme-toggle" class="p-2 rounded-lg bg-zinc-100 dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-700 hover:border-brand-500 transition" title="Modo Claro / Oscuro">
            <i data-lucide="${isDark ? 'sun' : 'moon'}" class="w-4 h-4"></i>
          </button>

          <!-- Notifications Bell -->
          <button id="btn-open-notifs" class="relative p-2 rounded-lg bg-zinc-100 dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-700 hover:border-brand-500 transition" title="Notificaciones">
            <i data-lucide="bell" class="w-4 h-4"></i>
            ${unreadCount > 0 ? `<span class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">${unreadCount}</span>` : ''}
          </button>

          <!-- Quick Demo Profile Switcher -->
          <select id="select-demo-role" title="Cambio Rápido de Perfil Demo" class="hidden sm:block px-2.5 py-1.5 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/30 text-xs font-bold cursor-pointer">
            <option value="buyer" ${user.role === 'buyer' ? 'selected' : ''}>👤 Comprador</option>
            <option value="vendor" ${user.role === 'vendor' ? 'selected' : ''}>🏢 Empresa</option>
            <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>🛡️ Admin</option>
          </select>

          <!-- Auth Modal Button -->
          <button id="btn-open-auth" class="px-2.5 py-1.5 rounded-xl bg-obsidian-900 dark:bg-white text-white dark:text-obsidian-900 text-xs font-bold hover:opacity-90 transition flex items-center gap-1.5">
            <span class="w-5 h-5 rounded-full bg-brand-500 text-white text-[10px] flex items-center justify-center font-extrabold">${escapeHtml(user.avatar)}</span>
            <span class="hidden xl:inline max-w-[90px] truncate">${escapeHtml(user.alias)}</span>
          </button>
        </div>
      </div>

      <!-- Mobile Quick Nav -->
      <div class="md:hidden border-t border-zinc-200/70 dark:border-zinc-800/70 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        ${navLink('#/', t('navHome', lang), 'home')}
        ${navLink('#/catalogo', t('navCatalog', lang), 'catalogo')}
        ${navLink('#/comprador', t('navBuyer', lang), 'comprador')}
        ${navLink('#/empresa', t('navVendor', lang), 'empresa')}
        ${navLink('#/admin', t('navAdmin', lang), 'admin')}
        <select id="select-demo-role-mobile" class="ml-auto px-2 py-1 rounded-lg bg-brand-500/15 text-brand-500 text-xs font-bold">
          <option value="buyer" ${user.role === 'buyer' ? 'selected' : ''}>Comprador</option>
          <option value="vendor" ${user.role === 'vendor' ? 'selected' : ''}>Empresa</option>
          <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
        </select>
      </div>
    </nav>
  `;
}

export function bindSearchPredictive(state) {
  const input = document.getElementById('global-search-input');
  const box = document.getElementById('global-search-results');
  if (!input || !box) return;

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { box.classList.add('hidden'); return; }
    const matches = state.auctions
      .filter(a => a.status === 'active' && (a.title.toLowerCase().includes(q) || a.brand.toLowerCase().includes(q) || a.originCompany.toLowerCase().includes(q)))
      .slice(0, 6);

    if (!matches.length) {
      box.innerHTML = `<div class="p-4 text-xs text-zinc-500">No encontramos lotes activos para "${escapeHtml(q)}".</div>`;
    } else {
      box.innerHTML = matches.map(m => `
        <a href="#/subasta/${m.id}" class="flex items-center gap-3 p-2.5 hover:bg-zinc-50 dark:hover:bg-obsidian-700 transition border-b border-zinc-100 dark:border-zinc-800 last:border-0">
          <img src="${m.image}" class="w-12 h-9 rounded-lg object-cover bg-obsidian-900" />
          <div class="min-w-0 flex-1">
            <div class="text-xs font-bold truncate">${escapeHtml(m.title)}</div>
            <div class="text-[11px] text-zinc-500">${escapeHtml(m.brand)} · ${escapeHtml(m.condition)}</div>
          </div>
          <div class="text-xs font-extrabold text-brand-500 tabular-nums">${formatMoney(m.currentPrice, state.settings.region)}</div>
        </a>
      `).join('') + `<a href="#/catalogo?q=${encodeURIComponent(q)}" class="block text-center py-2 text-xs font-bold text-brand-500 hover:bg-zinc-50 dark:hover:bg-obsidian-700">Ver todos los resultados →</a>`;
    }
    box.classList.remove('hidden');
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      box.classList.add('hidden');
      window.location.hash = `#/catalogo?q=${encodeURIComponent(input.value.trim())}`;
    }
  });

  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !box.contains(e.target)) box.classList.add('hidden');
  });
}
