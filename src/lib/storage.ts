import { emptyData, newItem } from './data';
import type { ReceiptData } from './types';

// O rascunho fica apenas neste navegador, para não se perder o trabalho ao fechar a página.
const KEY = 'recibo-digital:rascunho';
const PREF = 'recibo-digital:guardar';

export const isSaving = () => { try { return localStorage.getItem(PREF) !== 'nao'; } catch { return false; } };
export function setSaving(on: boolean) {
  try { localStorage.setItem(PREF, on ? 'sim' : 'nao'); if (!on) localStorage.removeItem(KEY); } catch { /* armazenamento indisponível */ }
}
export function clearDraft() { try { localStorage.removeItem(KEY); } catch { /* indisponível */ } }
/** Devolve false se não foi possível guardar (quota cheia, modo privado). */
export function saveDraft(d: ReceiptData): boolean {
  try { if (isSaving()) localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; }
}
export function loadDraft(): ReceiptData {
  const base = emptyData();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const s = JSON.parse(raw);
    return {
      ...base, ...s,
      company: { ...base.company, ...s.company }, client: { ...base.client, ...s.client }, footer: { ...base.footer, ...s.footer },
      items: Array.isArray(s.items) && s.items.length ? s.items : [newItem()],
    };
  } catch { return base; }
}
