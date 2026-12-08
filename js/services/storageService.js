import { createSeedData } from '../data/seedData.js';
import { broadcastEvent } from './realtimeService.js';

const STORAGE_KEY = 'liquidex_mvp_state_v1';
let memoryState = null;

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.schemaVersion === '1.0.0' && Array.isArray(parsed.auctions)) {
        memoryState = parsed;
        return memoryState;
      }
    }
  } catch (e) {
    console.warn('Error leyendo localStorage, restaurando seed:', e);
  }
  memoryState = createSeedData();
  saveState(memoryState, false);
  return memoryState;
}

export function getState() {
  return memoryState || loadState();
}

export function saveState(nextState = memoryState, shouldBroadcast = true) {
  memoryState = nextState;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
  } catch (e) {
    console.warn('Error guardando en localStorage:', e);
  }
  if (shouldBroadcast) broadcastEvent('STATE_SYNC', { updatedAt: Date.now() });
}

export function resetDemoState() {
  memoryState = createSeedData();
  saveState(memoryState, true);
  return memoryState;
}
