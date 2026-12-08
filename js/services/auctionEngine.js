import { getState, saveState } from './storageService.js';
import { pushNotification, showToast } from './notificationService.js';
import { formatMoney } from '../utils/formatters.js';

const lastBidByUser = new Map();
const RATE_LIMIT_MS = 2200;

function auditHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return '0x' + (h >>> 0).toString(16).padStart(8, '0') + 'e9c';
}

export function placeBid({ auctionId, userId, amount, isBot = false }) {
  const state = getState();
  const now = Date.now();
  const auction = state.auctions.find(a => a.id === auctionId);
  const user = state.users.find(u => u.id === userId);

  if (!auction || auction.status !== 'active') return { ok: false, error: 'Esta subasta no está activa.' };
  if (!user || user.status !== 'active') return { ok: false, error: 'Tu cuenta está suspendida o no habilitada.' };
  if (now >= auction.endTime) return { ok: false, error: 'La subasta ya finalizó.' };

  if (!isBot) {
    const prevTs = lastBidByUser.get(userId) || 0;
    if (now - prevTs < RATE_LIMIT_MS) {
      return { ok: false, error: 'Protección anti-bots: espera 2 segundos antes de pujar de nuevo.' };
    }
  }

  if (auction.highestBidderId === userId) {
    return { ok: false, error: 'Ya eres el mejor postor actual. No se permiten pujas duplicadas consecutivas.' };
  }

  const minAllowed = auction.bids.length === 0 ? auction.startPrice : auction.currentPrice + auction.minIncrement;
  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount < minAllowed) {
    return { ok: false, error: `La puja mínima permitida es ${formatMoney(minAllowed, state.settings.region)}.` };
  }

  // Anti-Sniping check
  const snipeWinMs = (state.settings.antiSnipingWindowSec || 30) * 1000;
  const snipeExtMs = (state.settings.antiSnipingExtendSec || 60) * 1000;
  let antiSnipingTriggered = false;
  if (auction.endTime - now <= snipeWinMs) {
    auction.endTime += snipeExtMs;
    auction.antiSnipingCount = (auction.antiSnipingCount || 0) + 1;
    antiSnipingTriggered = true;
  }

  const prevLeaderId = auction.highestBidderId;
  const record = {
    id: `bid-${auction.id}-${auction.bids.length + 1}-${now}`,
    userId: user.id, bidderAlias: user.alias, amount: numAmount, timestamp: now,
    isAutoExt: antiSnipingTriggered,
    hash: auditHash(`${auction.id}|${user.id}|${numAmount}|${now}`),
  };

  auction.bids.push(record);
  auction.currentPrice = numAmount;
  auction.highestBidderId = user.id;
  auction.highestBidderAlias = user.alias;
  auction.priceHistory.push({ label: `#${auction.bids.length}`, price: numAmount });
  if (!isBot) lastBidByUser.set(userId, now);

  saveState(state);

  if (prevLeaderId && prevLeaderId !== user.id) {
    pushNotification({
      userId: prevLeaderId, type: 'outbid', title: '¡Te han superado en una subasta!',
      message: `${user.alias} ofertó ${formatMoney(numAmount, state.settings.region)} en "${auction.title}".`,
      channel: 'Push + In-App (Simulado)', link: `#/subasta/${auction.id}`,
    });
  }

  if (antiSnipingTriggered) {
    showToast({
      title: 'Anti-Sniping Activado (+60s)',
      message: `Se extendió automáticamente el cierre de "${auction.title.slice(0, 36)}..."`,
      type: 'warning', channel: 'Motor Subastas',
    });
  }

  return { ok: true, bid: record, antiSnipingTriggered };
}

export function executeBuyNow({ auctionId, userId }) {
  const state = getState();
  const auction = state.auctions.find(a => a.id === auctionId);
  const user = state.users.find(u => u.id === userId);
  if (!auction || auction.status !== 'active' || auction.modality !== 'buy_now' || !auction.buyNowPrice) {
    return { ok: false, error: 'Compra inmediata no disponible.' };
  }
  if (!user || user.status !== 'active') return { ok: false, error: 'Cuenta no autorizada.' };

  const now = Date.now();
  auction.currentPrice = auction.buyNowPrice;
  auction.highestBidderId = user.id;
  auction.highestBidderAlias = user.alias;
  auction.winnerId = user.id;
  auction.status = 'sold';
  auction.endTime = now;
  auction.bids.push({
    id: `buynow-${auction.id}-${now}`, userId: user.id, bidderAlias: user.alias + ' (Buy Now)',
    amount: auction.buyNowPrice, timestamp: now, isAutoExt: false,
    hash: auditHash(`BUYNOW|${auction.id}|${user.id}|${now}`),
  });

  const order = {
    id: `ORD-2026-${Math.floor(1000 + Math.random() * 8999)}`,
    auctionId: auction.id, auctionTitle: auction.title, auctionImage: auction.image,
    brand: auction.brand, retailPrice: auction.retailPrice, winningBid: auction.buyNowPrice,
    buyerId: user.id, vendorId: auction.vendorId, weightKg: auction.weightKg || 2.0,
    status: 'pending_payment', shippingCarrier: null, shippingAddress: null, trackingCode: null,
    paymentMethod: null, createdAt: now,
    timeline: [
      { step: 'Adjudicado (Buy Now)', done: true, date: new Date(now).toLocaleString('es-EC') },
      { step: 'Pagado', done: false, date: null }, { step: 'Empacado', done: false, date: null },
      { step: 'En tránsito', done: false, date: null }, { step: 'Entregado', done: false, date: null },
    ],
  };
  state.orders.unshift(order);
  saveState(state);

  pushNotification({
    userId: user.id, type: 'won', title: '¡Compra Inmediata Confirmada!',
    message: `Adquiriste "${auction.title}" por ${formatMoney(auction.buyNowPrice, state.settings.region)}. Procede al pago.`,
    channel: 'Push + Email (Simulado)', link: `#/checkout/${order.id}`,
  });

  return { ok: true, order };
}

export function processExpiredAuctions() {
  const state = getState();
  const now = Date.now();
  let changed = false;

  for (const a of state.auctions) {
    if (a.status !== 'active' || now < a.endTime) continue;
    changed = true;
    const hasBids = a.bids.length > 0 && a.highestBidderId;
    const reservePassed = a.modality !== 'reserva' || a.currentPrice >= (a.reservePrice || 0);

    if (hasBids && reservePassed) {
      a.status = 'sold';
      a.winnerId = a.highestBidderId;
      const order = {
        id: `ORD-2026-${Math.floor(1000 + Math.random() * 8999)}`,
        auctionId: a.id, auctionTitle: a.title, auctionImage: a.image,
        brand: a.brand, retailPrice: a.retailPrice, winningBid: a.currentPrice,
        buyerId: a.winnerId, vendorId: a.vendorId, weightKg: a.weightKg || 2.0,
        status: 'pending_payment', shippingCarrier: null, shippingAddress: null,
        trackingCode: null, paymentMethod: null, createdAt: now,
        timeline: [
          { step: 'Adjudicado', done: true, date: new Date(now).toLocaleString('es-EC') },
          { step: 'Pagado', done: false, date: null }, { step: 'Empacado', done: false, date: null },
          { step: 'En tránsito', done: false, date: null }, { step: 'Entregado', done: false, date: null },
        ],
      };
      state.orders.unshift(order);
      pushNotification({
        userId: a.winnerId, type: 'won', title: '¡Felicidades! Ganaste la subasta',
        message: `Te adjudicaste "${a.title}" por ${formatMoney(a.currentPrice, state.settings.region)}.`,
        channel: 'Push + Email (Simulado)', link: `#/checkout/${order.id}`,
      });
    } else {
      a.status = 'ended';
    }
  }
  if (changed) saveState(state);
  return changed;
}

export function runCompetitorBotTick() {
  const state = getState();
  if (!state.settings.botSimulatorEnabled) return false;
  const active = state.auctions.filter(a => a.status === 'active' && a.endTime > Date.now() + 5000);
  if (!active.length) return false;
  const target = active[Math.floor(Math.random() * active.length)];
  const bots = ['usr-buyer-2', 'usr-buyer-3', 'usr-buyer-4'].filter(id => id !== target.highestBidderId);
  if (!bots.length) return false;
  const botId = bots[Math.floor(Math.random() * bots.length)];
  const nextBid = target.currentPrice + target.minIncrement;
  if (nextBid >= target.retailPrice * 0.88) return false;
  const res = placeBid({ auctionId: target.id, userId: botId, amount: nextBid, isBot: true });
  return res.ok;
}
