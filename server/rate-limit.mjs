// Bounded fixed-window limiter. A saturated table rejects new clients rather than
// evicting active counters (which would let clients reset their quotas).
export function createRateLimiter({ windowMs = 60_000, maxRequests = 20, maxClients = 10_000, now = Date.now } = {}) {
  const counts = new Map();
  let lastSweep = now();
  return function limited(ip) {
    const time = now();
    if (time - lastSweep >= windowMs || counts.size >= maxClients) {
      for (const [key, entry] of counts) {
        if (time - entry.startedAt >= windowMs) counts.delete(key);
      }
      lastSweep = time;
    }
    const entry = counts.get(ip);
    if (!entry || time - entry.startedAt >= windowMs) {
      if (counts.size >= maxClients && !entry) return true;
      counts.set(ip, { startedAt: time, count: 1 });
      return false;
    }
    if (entry.count >= maxRequests) return true;
    entry.count += 1;
    return false;
  };
}
