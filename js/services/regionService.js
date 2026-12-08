import { REGIONS } from '../data/seedData.js';
import { getState, saveState } from './storageService.js';

export function getActiveRegion() {
  const state = getState();
  return REGIONS[state.settings.region] || REGIONS.EC;
}

export function setRegion(code) {
  if (!REGIONS[code]) return;
  const state = getState();
  state.settings.region = code;
  saveState(state);
}

export function setLang(lang) {
  const state = getState();
  state.settings.lang = lang === 'en' ? 'en' : 'es';
  saveState(state);
}

export function calculateOrderTotals(winningBidUsd, weightKg = 2, zoneMultiplier = 1.0) {
  const state = getState();
  const region = getActiveRegion();
  const buyerCommPct = Number(state.settings.buyerCommissionPct || 8) + Number(region.commissionDelta || 0);
  const subtotalUsd = Number(winningBidUsd || 0);
  const commissionUsd = Number(((subtotalUsd * buyerCommPct) / 100).toFixed(2));
  const shippingUsd = Number(((region.shippingBaseUsd + Math.min(weightKg, 80) * region.shippingPerKgUsd) * zoneMultiplier).toFixed(2));
  const taxableUsd = subtotalUsd + commissionUsd;
  const taxUsd = Number((taxableUsd * region.taxRate).toFixed(2));
  const totalUsd = Number((subtotalUsd + commissionUsd + taxUsd + shippingUsd).toFixed(2));
  return {
    region, buyerCommPct, subtotalUsd, commissionUsd, taxUsd, shippingUsd, totalUsd,
    taxLabel: `${region.taxName} (${Math.round(region.taxRate * 100)}%)`,
  };
}
