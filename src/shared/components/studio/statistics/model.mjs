export const TIME_ZONE = "Europe/Kyiv";
export const STATUS_LABELS = {
  new: "Нове", processing: "В обробці", shipped: "Відправлено",
  completed: "Виконано", returned: "Повернено", cancelled: "Скасовано",
};

/** @param {Date} date */
export function kyivDate(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  return ["year", "month", "day"].map(key => parts.find(part => part.type === key)?.value).join("-");
}

/** @param {string} value */
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** @param {string} value @param {number} days */
export function addDays(value, days) {
  const date = new Date(`${value}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** @param {string} period @param {Date} [now] */
export function presetRange(period, now = new Date()) {
  const end = kyivDate(now);
  const start = period === "week" ? addDays(end, -6)
    : period === "month" ? `${end.slice(0, 7)}-01`
    : period === "year" ? `${end.slice(0, 4)}-01-01` : end;
  return { start, end };
}

/** Convert a Kyiv calendar midnight to UTC, respecting DST.
 * @param {string} value
 */
export function kyivMidnight(value) {
  if (!validDate(value)) throw new Error("Некоректна дата");
  const target = Date.parse(`${value}T00:00:00Z`);
  let result = target;
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  });
  for (let i = 0; i < 3; i++) {
    const parts = formatter.formatToParts(new Date(result));
    const part = key => parts.find(item => item.type === key)?.value;
    const local = Date.parse(`${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}:${part("second")}Z`);
    result += target - local;
  }
  return new Date(result);
}

/**
 * @typedef {{ id: string, title: string, author: string, quantity: number, price: number }} SaleItem
 * @typedef {{ date: string, status: string, total: number, items: SaleItem[] }} SaleOrder
 * @param {SaleOrder[]} orders
 * @param {string} start
 * @param {string} end
 */
export function calculateStatistics(orders, start, end) {
  if (!validDate(start) || !validDate(end) || start > end) throw new Error("Перевірте обраний період");
  const monthly = (Date.parse(end) - Date.parse(start)) / 86400000 > 90;
  /** @type {Map<string, number>} */
  const buckets = new Map();
  if (monthly) {
    let month = `${start.slice(0, 7)}-01`;
    while (month <= end) {
      buckets.set(month.slice(0, 7), 0);
      const date = new Date(`${month}T12:00:00Z`);
      date.setUTCMonth(date.getUTCMonth() + 1);
      month = date.toISOString().slice(0, 10);
    }
  } else {
    for (let day = start; day <= end; day = addDays(day, 1)) buckets.set(day, 0);
  }
  /** @type {Record<string, number>} */
  const statuses = Object.fromEntries(Object.keys(STATUS_LABELS).map(status => [status, 0]));
  /** @type {Map<string, {id: string, title: string, author: string, quantity: number, revenue: number}>} */
  const books = new Map();
  let revenue = 0, completed = 0, units = 0, count = 0;
  for (const order of orders) {
    const date = new Date(order.date);
    if (!Number.isFinite(date.getTime())) continue;
    const day = kyivDate(date);
    if (day < start || day > end) continue;
    count++;
    statuses[order.status] = (statuses[order.status] ?? 0) + 1;
    if (order.status !== "completed") continue;
    completed++;
    const total = Number.isFinite(order.total) ? Math.max(0, order.total) : 0;
    revenue += total;
    const key = monthly ? day.slice(0, 7) : day;
    buckets.set(key, (buckets.get(key) ?? 0) + total);
    for (const item of order.items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0 || !Number.isFinite(item.price) || item.price < 0) continue;
      units += item.quantity;
      // Snapshot data keeps deleted books in historical statistics.
      const key = item.id || `${item.title}\u0000${item.author}`;
      const book = books.get(key) ?? { id: item.id, title: item.title, author: item.author, quantity: 0, revenue: 0 };
      book.quantity += item.quantity;
      book.revenue += item.price * item.quantity;
      books.set(key, book);
    }
  }
  return {
    revenue, completed, units, count, average: completed ? revenue / completed : 0,
    statuses, monthly,
    timeline: [...buckets].map(([date, revenue]) => ({ date, revenue })),
    topBooks: [...books.values()].sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue || a.title.localeCompare(b.title)),
  };
}
