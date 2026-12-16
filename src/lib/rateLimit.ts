
const requestLog = new Map<string, number[]>();

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_MINUTE = 4;
const MAX_REQUESTS_PER_DAY = 15;

// Tracks total Gemini requests across users in this server process.
let dailyUsage = {
  date: new Date().toISOString().slice(0, 10),
  count: 0,
};

export function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);

  // Reset the daily counter when the UTC date changes.
  if (dailyUsage.date !== today) {
    dailyUsage = { date: today, count: 0 };
  }

  // Enforce the daily limit.
  if (dailyUsage.count >= MAX_REQUESTS_PER_DAY) {
    return false;
  }

  // Enforce the per-IP minute limit.
  const recentRequests = (requestLog.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < WINDOW_MS
  );

  if (recentRequests.length >= MAX_REQUESTS_PER_MINUTE) {
    requestLog.set(ip, recentRequests);
    return false;
  }

  recentRequests.push(now);
  requestLog.set(ip, recentRequests);

  dailyUsage.count++;

  return true;
}
