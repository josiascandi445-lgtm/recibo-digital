import type { ReceiptData } from './types';

export const MAX_PRICE = 999_999_999.99;
export const MAX_QTY = 99_999;

/**
 * Interpreta o que o utilizador escreve ("1.250,50", "1,250.50", "12500").
 * Em valores monetários, um único separador seguido de 3 algarismos é de milhares;
 * nas quantidades é sempre decimal.
 */
export function parseNumber(raw: string, kind: 'money' | 'qty' = 'money'): number {
  let s = String(raw ?? '').replace(/[^\d.,]/g, '');
  if (!s) return 0;
  const seps = s.match(/[.,]/g) ?? [];
  if (seps.length) {
    const last = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','));
    const mixed = s.includes('.') && s.includes(',');
    const grouping = !mixed && (seps.length > 1 || (kind === 'money' && s.length - last - 1 === 3 && !/^0[.,]/.test(s)));
    if (grouping) s = s.replace(/[.,]/g, '');
    else s = s.slice(0, last).replace(/[.,]/g, '') + '.' + s.slice(last + 1);
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

export const toCents = (n: number) => Math.round(n * 100 + 1e-7);

export function lineValues(qty: string, price: string) {
  const q = Math.min(parseNumber(qty, 'qty'), MAX_QTY);
  const unit = toCents(Math.min(parseNumber(price), MAX_PRICE));
  return { qty: q, unit, total: Math.round(q * unit + 1e-7) };
}

export function totals(d: ReceiptData) {
  const subtotal = d.items.reduce((sum, i) => sum + lineValues(i.qty, i.price).total, 0);
  let discount = 0;
  if (d.discountType === 'percent') discount = Math.round((subtotal * Math.min(parseNumber(d.discountValue, 'qty'), 100)) / 100);
  if (d.discountType === 'fixed') discount = Math.min(toCents(parseNumber(d.discountValue)), subtotal);
  const total = subtotal - discount;
  const paid = d.status === 'paid' ? total : d.status === 'pending' ? 0 : Math.min(toCents(parseNumber(d.amountPaid)), total);
  return { subtotal, discount, total, paid, balance: total - paid };
}

export const formatQty = (q: number) => String(Math.round(q * 1000) / 1000).replace('.', ',');
export const formatDate = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : '—');
