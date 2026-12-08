import { getState, saveState } from './storageService.js';
import { escapeHtml } from '../utils/formatters.js';

export function showToast({ title, message, type = 'info', channel = 'In-App' }) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const styles = {
    success: 'border-emerald-500/40 bg-emerald-950/95 text-emerald-100',
    warning: 'border-amber-500/40 bg-amber-950/95 text-amber-100',
    error: 'border-red-500/40 bg-red-950/95 text-red-100',
    info: 'border-zinc-700 bg-obsidian-900/95 text-zinc-100',
  };
  const el = document.createElement('div');
  el.className = `toast-enter pointer-events-auto rounded-xl border p-3.5 shadow-2xl backdrop-blur-md ${styles[type] || styles.info}`;
  el.innerHTML = `
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <span class="font-bold text-xs tracking-wide uppercase">${escapeHtml(title)}</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded bg-white/10 opacity-80">${escapeHtml(channel)}</span>
        </div>
        <p class="text-xs opacity-90 mt-1 leading-relaxed">${escapeHtml(message)}</p>
      </div>
      <button class="text-xs opacity-60 hover:opacity-100 px-1" onclick="this.closest('.toast-enter').remove()">✕</button>
    </div>
  `;
  root.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 5200);
}

export function pushNotification({ userId, type = 'info', title, message, channel = 'Push + Email (Simulado)', link = '#/comprador' }) {
  const state = getState();
  const notif = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    userId, type, title, message, channel, link, read: false, createdAt: Date.now(),
  };
  state.notifications.unshift(notif);
  if (state.notifications.length > 60) state.notifications.length = 60;
  saveState(state);
  if (userId === state.currentUserId) {
    const toastType = type === 'won' || type === 'payment' ? 'success' : type === 'outbid' ? 'warning' : 'info';
    showToast({ title, message, type: toastType, channel });
  }
  return notif;
}

export function markAllRead(userId) {
  const state = getState();
  state.notifications.forEach(n => { if (n.userId === userId) n.read = true; });
  saveState(state);
}
