export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

export function getBangladeshDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

export function getBangladeshYear(date = new Date()) {
  return getBangladeshDateParts(date).year;
}

export function getBangladeshDateInputValue(date = new Date()) {
  const parts = getBangladeshDateParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function formatMoney(amount: number | string) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(Number(amount));
}
