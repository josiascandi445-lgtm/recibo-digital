export interface HSV { h: number; s: number; v: number }

export const isHex = (s: string) => /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s.trim());
export function normalizeHex(s: string): string {
  let h = s.trim().replace('#', '').toLowerCase();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return '#' + h;
}
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(normalizeHex(hex).slice(i, i + 2), 16));
const toHex = (a: number[]) => '#' + a.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');

export function hexToHsv(hex: string): HSV {
  const [r, g, b] = rgb(hex).map((x) => x / 255);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}
export function hsvToHex({ h, s, v }: HSV): string {
  const f = (n: number) => { const k = (n + h / 60) % 6; return (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255; };
  return toHex([f(5), f(3), f(1)]);
}
export function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((x) => { const c = x / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
/** Cor de texto a usar por cima de um preenchimento. */
export const onColor = (bg: string) => (contrast(bg, '#ffffff') >= contrast(bg, '#000000') ? '#ffffff' : '#000000');
/** Ajusta uma cor até ser legível como texto sobre o papel (contraste >= 4.5). */
export function readableOn(color: string, paper: string, min = 4.5): string {
  const target = luminance(paper) > 0.4 ? 0 : 255;
  let c = normalizeHex(color);
  for (let i = 0; i < 40 && contrast(c, paper) < min; i++) c = toHex(rgb(c).map((x) => x + (target - x) * 0.08));
  return c;
}
