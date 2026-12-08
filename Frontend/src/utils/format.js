const currency = import.meta.env.VITE_CURRENCY || 'USD';
const priceFormatter = new Intl.NumberFormat(undefined, { style: 'currency', currency });

export const formatPrice = (value) => priceFormatter.format(Number(value) || 0);

export const LOW_STOCK_THRESHOLD = 5;

export function stockStatus(stock) {
  const qty = Number(stock) || 0;
  if (qty <= 0) return { label: 'Out of Stock', tone: 'red' };
  if (qty <= LOW_STOCK_THRESHOLD) return { label: 'Low Stock', tone: 'amber' };
  return { label: 'In Stock', tone: 'green' };
}

/** The currency symbol for the configured currency, e.g. "$" or "₹". */
export const currencySymbol =
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? '$';
