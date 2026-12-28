import type { Currency } from './types';

// Cada moeda tem o seu próprio formato: nunca se misturam símbolos nem separadores.
const FORMATS: Record<Currency, { thousands: string; decimal: string; wrap: (n: string) => string }> = {
  AOA: { thousands: '\u00a0', decimal: ',', wrap: (n) => `${n}\u00a0Kz` },
  BRL: { thousands: '.', decimal: ',', wrap: (n) => `R$\u00a0${n}` },
  USD: { thousands: ',', decimal: '.', wrap: (n) => `$${n}` },
  EUR: { thousands: '.', decimal: ',', wrap: (n) => `${n}\u00a0€` },
};

export const CURRENCIES: { code: Currency; label: string }[] = [
  { code: 'AOA', label: 'AOA — Kwanza (Kz)' },
  { code: 'BRL', label: 'BRL — Real (R$)' },
  { code: 'USD', label: 'USD — Dólar ($)' },
  { code: 'EUR', label: 'EUR — Euro (€)' },
];

/** Recebe um valor em cêntimos (inteiro). */
export function formatMoney(cents: number, currency: Currency): string {
  const f = FORMATS[currency];
  const sign = cents < 0 ? '−' : '';
  const abs = Math.abs(Math.round(cents));
  const int = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, f.thousands);
  const dec = String(abs % 100).padStart(2, '0');
  return sign + f.wrap(int + f.decimal + dec);
}
