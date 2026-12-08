import { loadState, getState, saveState, resetDemoState } from './services/storageService.js';
import { subscribeRealtime } from './services/realtimeService.js';
import { switchDemoRole } from './services/authService.js';
import { setRegion, setLang } from './services/regionService.js';
import { processExpiredAuctions, runCompetitorBotTick } from './services/auctionEngine.js';
import { showToast } from './services/notificationService.js';
import { formatCountdown } from './utils/formatters.js';

import { renderNavbar, bindSearchPredictive } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { openAuthModal, openNotificationsDrawer } from './components/modals.js';

import { renderHomeView, bindHomeEvents } from './views/homeView.js';
import { renderCatalogView, bindCatalogEvents } from './views/catalogView.js';
import { renderAuctionDetailView, bindAuctionDetailEvents } from './views/auctionDetailView.js';
import { renderBuyerView, bindBuyerEvents } from './views/buyerView.js';
import { renderVendorView, bindVendorEvents } from './views/vendorView.js';
import { renderAdminView, bindAdminEvents } from './views/adminView.js';
import { renderCheckoutView, bindCheckoutEvents } from './views/checkoutView.js';

function parseHashRoute() {
  const raw = (window.location.hash || '#/').replace(/^#/, '');
  const [pathPart, queryPart] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart || '');
  return { route: parts[0] || 'home', id: parts[1] || null, params };
}

function updateBotButtonLabel(state) {
  const btn = document.getElementById('btn-bot-toggle');
  if (btn) {
    const on = !!state.settings.botSimulatorEnabled;
    btn.textContent = on ? 'Bot Pujas: ON (Live)' : 'Bot Pujas: OFF';
    btn.className = on
      ? 'text-emerald-400 hover:text-emerald-300 font-bold transition'
      : 'text-amber-400 hover:text-amber-300 font-medium transition';
  }
}

export function renderApp() {
  const state = getState();
  const { route, id, params } = parseHashRoute();

  // Render Navbar & Footer
  document.getElementById('navbar-root').innerHTML = renderNavbar(state, route);
  document.getElementById('footer-root').innerHTML = renderFooter();
  updateBotButtonLabel(state);

  // Render Active View
  const appRoot = document.getElementById('app-root');
  if (route === 'catalogo') {
    appRoot.innerHTML = renderCatalogView(state, params);
    bindCatalogEvents();
  } else if (route === 'subasta' && id) {
    appRoot.innerHTML = renderAuctionDetailView(state, id);
    bindAuctionDetailEvents(state, id, renderApp);
  } else if (route === 'comprador') {
    appRoot.innerHTML = renderBuyerView(state);
    bindBuyerEvents(renderApp);
  } else if (route === 'empresa') {
    appRoot.innerHTML = renderVendorView(state);
    bindVendorEvents(renderApp);
  } else if (route === 'admin') {
    appRoot.innerHTML = renderAdminView(state);
    bindAdminEvents(state, renderApp);
  } else if (route === 'checkout' && id) {
    appRoot.innerHTML = renderCheckoutView(state, id);
    bindCheckoutEvents(state, id);
  } else {
    appRoot.innerHTML = renderHomeView(state);
    bindHomeEvents();
  }

  // Bind Navbar Events
  bindSearchPredictive(state);

  const regionSel = document.getElementById('select-region');
  if (regionSel) regionSel.onchange = (e) => { setRegion(e.target.value); renderApp(); };

  const langBtn = document.getElementById('btn-lang-toggle');
  if (langBtn) langBtn.onclick = () => { setLang(state.settings.lang === 'es' ? 'en' : 'es'); renderApp(); };

  const themeBtn = document.getElementById('btn-theme-toggle');
  if (themeBtn) {
    themeBtn.onclick = () => {
      const dark = document.documentElement.classList.toggle('dark');
      localStorage.setItem('liquidex_theme', dark ? 'dark' : 'light');
      renderApp();
    };
  }

  const roleHandler = (e) => {
    const role = e.target.value;
    switchDemoRole(role);
    if (role === 'vendor') window.location.hash = '#/empresa';
    else if (role === 'admin') window.location.hash = '#/admin';
    else window.location.hash = '#/comprador';
    renderApp();
  };
  const roleSel = document.getElementById('select-demo-role');
  if (roleSel) roleSel.onchange = roleHandler;
  const roleSelMob = document.getElementById('select-demo-role-mobile');
  if (roleSelMob) roleSelMob.onchange = roleHandler;

  const authBtn = document.getElementById('btn-open-auth');
  if (authBtn) authBtn.onclick = () => openAuthModal(renderApp);

  const notifBtn = document.getElementById('btn-open-notifs');
  if (notifBtn) notifBtn.onclick = () => openNotificationsDrawer(renderApp);

  // Favorite Toggle Delegation
  appRoot.querySelectorAll('[data-fav-id]').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const st = getState();
      const u = st.users.find(x => x.id === st.currentUserId);
      if (!u) return;
      const aid = btn.dataset.favId;
      u.favorites = u.favorites || [];
      if (u.favorites.includes(aid)) u.favorites = u.favorites.filter(x => x !== aid);
      else u.favorites.push(aid);
      saveState(st);
      renderApp();
    };
  });

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

// Live 1-second timer tick (updates countdown badges smoothly without losing form focus)
function startLiveTimers() {
  setInterval(() => {
    const now = Date.now();
    document.querySelectorAll('[data-countdown]').forEach(el => {
      const endMs = Number(el.dataset.countdown);
      if (!endMs) return;
      const cd = formatCountdown(endMs, now);
      el.textContent = cd.text;
      if (cd.snipeZone) el.classList.add('snipe-pulse');
    });
    if (processExpiredAuctions()) renderApp();
  }, 1000);

  // Competitor Bot Simulator every 9 seconds when enabled
  setInterval(() => {
    if (runCompetitorBotTick()) {
      const { route } = parseHashRoute();
      if (['home', 'catalogo', 'subasta', 'comprador'].includes(route)) renderApp();
    }
  }, 9000);
}

// Bootstrap Application
document.addEventListener('DOMContentLoaded', () => {
  loadState();

  const resetBtn = document.getElementById('btn-reset-demo-top');
  if (resetBtn) {
    resetBtn.onclick = () => {
      resetDemoState();
      showToast({ title: 'Datos Demo Restablecidos', message: 'Catálogo, usuarios, pujas y temporizadores restaurados.', type: 'info' });
      renderApp();
    };
  }

  const botBtn = document.getElementById('btn-bot-toggle');
  if (botBtn) {
    botBtn.onclick = () => {
      const st = getState();
      st.settings.botSimulatorEnabled = !st.settings.botSimulatorEnabled;
      saveState(st);
      updateBotButtonLabel(st);
      showToast({
        title: st.settings.botSimulatorEnabled ? 'Simulador de Pujas Activado' : 'Simulador Desactivado',
        message: st.settings.botSimulatorEnabled ? 'Otros compradores pujarán automáticamente cada 9s para pruebas en vivo.' : 'Pujas automáticas detenidas.',
        type: 'info',
      });
    };
  }

  // Multi-tab BroadcastChannel real-time sync
  subscribeRealtime((msg) => {
    if (msg && msg.type === 'STATE_SYNC') {
      loadState();
      renderApp();
    }
  });

  window.addEventListener('hashchange', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderApp();
  });

  renderApp();
  startLiveTimers();
});
