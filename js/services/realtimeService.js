const CHANNEL_NAME = 'liquidex_realtime_sync_v1';
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

export function broadcastEvent(type, payload = {}) {
  if (!channel) return;
  try { channel.postMessage({ type, payload, ts: Date.now() }); } catch (_) {}
}

export function subscribeRealtime(handler) {
  if (!channel) return () => {};
  const listener = (ev) => { if (ev && ev.data) handler(ev.data); };
  channel.addEventListener('message', listener);
  return () => channel.removeEventListener('message', listener);
}
