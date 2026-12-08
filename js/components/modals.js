import { getState } from '../services/storageService.js';
import { getCurrentUser, registerSimulatedUser } from '../services/authService.js';
import { markAllRead } from '../services/notificationService.js';
import { escapeHtml, formatTimestamp } from '../utils/formatters.js';

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
}

export function openAuthModal(onSuccess) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `
    <div class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" id="auth-overlay">
      <div class="bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-display font-bold text-lg">Acceso y Verificación (Demo)</h3>
          <button id="close-auth-modal" class="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700">✕</button>
        </div>

        <div class="grid grid-cols-2 gap-2.5 mb-4">
          <button data-oauth="Google" class="py-2.5 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-brand-500 text-xs font-bold flex items-center justify-center gap-2 transition">
            <span class="w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-black">G</span> Continuar con Google
          </button>
          <button data-oauth="Apple" class="py-2.5 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-brand-500 text-xs font-bold flex items-center justify-center gap-2 transition">
            <span class="w-4 h-4 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-black text-[10px] flex items-center justify-center font-black"></span> Continuar con Apple
          </button>
        </div>

        <div class="relative text-center my-4">
          <hr class="border-zinc-200 dark:border-zinc-700" />
          <span class="bg-white dark:bg-obsidian-800 px-3 text-[11px] text-zinc-500 relative -top-2.5">o registro con verificación OTP simulada</span>
        </div>

        <form id="auth-form" class="space-y-3">
          <div>
            <label class="block text-xs font-semibold mb-1">Nombre completo o Empresa</label>
            <input name="name" required value="Andrés Morales" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-sm" />
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-semibold mb-1">Correo electrónico</label>
              <input name="email" type="email" required value="andres@empresa.ec" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Teléfono móvil</label>
              <input name="phone" required value="+593 99 812 3456" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-sm" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Tipo de cuenta</label>
            <select name="role" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-sm">
              <option value="buyer">Comprador Individual / Mayorista</option>
              <option value="vendor">Empresa / Proveedor de Liquidación</option>
            </select>
          </div>
          <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-400">
            <strong>Verificación simulada:</strong> Código OTP <code>482910</code> validado automáticamente para correo y SMS en modo demo.
          </div>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm transition">
            Verificar y Entrar
          </button>
        </form>
      </div>
    </div>
  `;

  document.getElementById('close-auth-modal').onclick = closeModal;
  document.getElementById('auth-overlay').onclick = (e) => { if (e.target.id === 'auth-overlay') closeModal(); };

  root.querySelectorAll('[data-oauth]').forEach(btn => {
    btn.onclick = () => {
      const provider = btn.dataset.oauth;
      registerSimulatedUser({ name: `Usuario ${provider} Demo`, email: `${provider.toLowerCase()}.demo@liquidex.app`, phone: '+593 99 555 0101', provider });
      closeModal();
      if (onSuccess) onSuccess();
    };
  });

  document.getElementById('auth-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    registerSimulatedUser({
      name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'), role: fd.get('role'), provider: 'Email + OTP',
    });
    closeModal();
    if (onSuccess) onSuccess();
  };
}

export function openNotificationsDrawer(onUpdate) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const state = getState();
  const user = getCurrentUser();
  const list = state.notifications.filter(n => n.userId === user.id);

  root.innerHTML = `
    <div class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end" id="notif-overlay">
      <div class="bg-white dark:bg-obsidian-900 border-l border-zinc-200 dark:border-zinc-800 w-full max-w-md h-full flex flex-col shadow-2xl">
        <div class="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h3 class="font-display font-bold text-base">Centro de Notificaciones</h3>
            <p class="text-[11px] text-zinc-500">Simulación In-App, Push y Email en tiempo real</p>
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-mark-read" class="text-xs font-semibold text-brand-500 hover:underline">Marcar leídas</button>
            <button id="btn-close-notifs" class="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">✕</button>
          </div>
        </div>
        <div class="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
          ${list.length === 0 ? `<div class="p-8 text-center text-sm text-zinc-500">No tienes notificaciones pendientes.</div>` : list.map(n => `
            <a href="${escapeHtml(n.link || '#/comprador')}" class="block p-4 hover:bg-zinc-50 dark:hover:bg-obsidian-800 transition ${n.read ? 'opacity-70' : 'bg-brand-500/5'}" onclick="document.getElementById('modal-root').innerHTML=''">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-xs font-bold text-zinc-900 dark:text-white">${escapeHtml(n.title)}</span>
                <span class="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500">${escapeHtml(n.channel)}</span>
              </div>
              <p class="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">${escapeHtml(n.message)}</p>
              <div class="text-[10px] text-zinc-400 mt-1.5">${formatTimestamp(n.createdAt)}</div>
            </a>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-close-notifs').onclick = closeModal;
  document.getElementById('notif-overlay').onclick = (e) => { if (e.target.id === 'notif-overlay') closeModal(); };
  document.getElementById('btn-mark-read').onclick = () => {
    markAllRead(user.id);
    closeModal();
    if (onUpdate) onUpdate();
  };
}

export function openCertificateModal(auction) {
  const root = document.getElementById('modal-root');
  if (!root || !auction?.inspectionCert) return;
  const c = auction.inspectionCert;
  root.innerHTML = `
    <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" id="cert-overlay">
      <div class="bg-white dark:bg-obsidian-800 border-2 border-amber-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
        <div class="flex items-start justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-700">
          <div>
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold uppercase tracking-wider">Certificado Digital Verificado (Demo)</span>
            <h3 class="font-display font-bold text-lg mt-1">Procedencia e Inspección Técnica</h3>
            <p class="text-xs text-zinc-500">ID: ${escapeHtml(c.certId)} · Hash: <code class="text-[11px]">${escapeHtml(c.hash)}</code></p>
          </div>
          <button id="close-cert" class="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700">✕</button>
        </div>
        <div class="py-4 space-y-3 text-xs">
          <div class="p-3 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700">
            <div class="font-bold text-sm mb-1">${escapeHtml(auction.title)}</div>
            <div class="text-zinc-500">Clasificación: <strong class="text-brand-500">${escapeHtml(c.grade)}</strong> · Origen: ${escapeHtml(auction.originCompany)} (${escapeHtml(auction.originType)})</div>
          </div>
          <p class="text-zinc-600 dark:text-zinc-300 leading-relaxed">${escapeHtml(c.provenanceNote)}</p>
          <div>
            <div class="font-bold mb-1.5">Checklist de Auditoría:</div>
            <ul class="space-y-1.5">
              ${c.checklist.map(item => `<li class="flex items-center gap-2 text-emerald-700 dark:text-emerald-400"><span>✓</span><span>${escapeHtml(item)}</span></li>`).join('')}
            </ul>
          </div>
          <div class="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-700 text-[11px] text-zinc-500">
            <span>Inspector: ${escapeHtml(c.inspectedBy)}</span>
            <span>Fecha: ${escapeHtml(c.inspectedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  `;
  document.getElementById('close-cert').onclick = closeModal;
  document.getElementById('cert-overlay').onclick = (e) => { if (e.target.id === 'cert-overlay') closeModal(); };
}
