import { getState, saveState } from './storageService.js';
import { showToast } from './notificationService.js';

export function getCurrentUser() {
  const state = getState();
  return state.users.find(u => u.id === state.currentUserId) || state.users[0];
}

export function switchDemoRole(role) {
  const state = getState();
  const map = { buyer: 'usr-buyer-1', vendor: 'usr-vendor-1', admin: 'usr-admin-1' };
  const targetId = map[role] || 'usr-buyer-1';
  const user = state.users.find(u => u.id === targetId);
  if (user) {
    state.currentUserId = user.id;
    saveState(state);
    showToast({ title: 'Perfil Demo Activo', message: `Cambiaste a ${user.name} (${role.toUpperCase()})`, type: 'info', channel: 'Auth Demo' });
  }
  return user;
}

export function registerSimulatedUser({ name, email, phone, provider = 'Email', role = 'buyer' }) {
  const state = getState();
  const existing = state.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    state.currentUserId = existing.id;
    saveState(state);
    showToast({ title: `Sesión iniciada (${provider})`, message: `Bienvenido de vuelta, ${existing.name}.`, type: 'success', channel: 'Auth' });
    return existing;
  }
  const initials = (name || 'US').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const newUser = {
    id: `usr-${Date.now()}`, name: name || 'Usuario Nuevo',
    alias: (name || 'User').replace(/\s+/g, '') + '_' + Math.floor(10 + Math.random() * 89),
    email, phone: phone || '+593 99 000 0000', role, status: 'active',
    verifiedEmail: true, verifiedPhone: true, vipMember: false,
    reputation: 5.0, completedDeals: 0, totalSpentUsd: 0, avatar: initials,
    tier: role === 'vendor' ? 'Básico' : 'Bronce', companyId: role === 'vendor' ? 'comp-1' : null,
    favorites: [], brandAlerts: ['Apple'], addresses: [], savedPayments: [], createdAt: Date.now(),
  };
  state.users.push(newUser);
  state.currentUserId = newUser.id;
  saveState(state);
  showToast({ title: `Cuenta verificada (${provider})`, message: `Correo y teléfono validados para ${newUser.name}.`, type: 'success', channel: 'KYC Demo' });
  return newUser;
}
