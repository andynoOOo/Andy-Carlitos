import { REGIONS } from '../data/seedData.js';

export function formatMoney(amountUsd, regionCode = 'EC') {
  const r = REGIONS[regionCode] || REGIONS.EC;
  const converted = Number(amountUsd || 0) * r.fxRate;
  const decimals = r.fxRate >= 100 ? 0 : 2;
  const formatted = converted.toLocaleString(regionCode === 'EC' ? 'en-US' : 'es-419', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${r.symbol}${formatted}`;
}

export function calcSavingsPct(retailPrice, currentPrice) {
  if (!retailPrice || retailPrice <= 0) return 0;
  return Math.max(0, Math.round(((retailPrice - currentPrice) / retailPrice) * 100));
}

export function formatCountdown(endTimeMs, nowMs = Date.now()) {
  const diff = Math.max(0, endTimeMs - nowMs);
  if (diff <= 0) return { text: 'FINALIZADA', ended: true, urgent: false, snipeZone: false, secondsLeft: 0 };
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = n => String(n).padStart(2, '0');
  const text = days > 0 ? `${days}d ${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return { text, ended: false, urgent: totalSec <= 600, snipeZone: totalSec <= 30, secondsLeft: totalSec };
}

export function formatTimestamp(ts) {
  return new Date(ts).toLocaleString('es-EC', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function escapeHtml(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

export function getModalityLabel(m) {
  if (m === 'reserva') return 'Precio de Reserva';
  if (m === 'buy_now') return 'Compra Inmediata';
  return 'Tradicional';
}

export function getModalityBadgeClass(m) {
  if (m === 'reserva') return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
  if (m === 'buy_now') return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
  return 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30';
}

export function getConditionBadgeClass(c) {
  if (c === 'Nuevo') return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
  if (c === 'Caja abierta') return 'bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30';
  if (c === 'Reacondicionado') return 'bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30';
  if (c === 'Devolución inspeccionada') return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
  return 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30';
}

export function parseCSV(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { row.push(field.trim()); field = ''; }
      else if (ch === '
' || ch === '') {
        if (ch === '' && next === '
') i++;
        row.push(field.trim());
        if (row.some(cell => cell.length > 0)) rows.push(row);
        row = []; field = '';
      } else field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some(cell => cell.length > 0)) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.toLowerCase().trim());
  return rows.slice(1).map(vals => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = vals[idx] !== undefined ? vals[idx] : ''; });
    return obj;
  });
}
