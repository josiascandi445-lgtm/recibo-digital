import type { CSSProperties, ReactNode } from 'react';
import { formatDate, formatQty, lineValues, totals } from '../lib/calc';
import { STATUS_LABEL } from '../lib/data';
import { formatMoney } from '../lib/money';
import type { ReceiptData } from '../lib/types';

export interface R {
  d: ReceiptData;
  t: ReturnType<typeof totals>;
  money: (cents: number) => string;
}
export const makeR = (d: ReceiptData): R => ({ d, t: totals(d), money: (c) => formatMoney(c, d.currency) });

export interface FrameProps { r: R; first: boolean; page: number; pages: number; children: ReactNode }
export interface Template {
  id: string;
  name: string;
  style: string;
  w: number;
  h: number;
  paper: string;       // cor de fundo sobre a qual o texto colorido tem de ser legível
  primary: string;
  secondary: string;
  Frame: (p: FrameProps) => ReactNode;
  Items: (p: { r: R; idx: number[] }) => ReactNode;
  blocks: (r: R) => ReactNode[];
}

export const A4 = { w: 794, h: 1123 };
export const A5 = { w: 559, h: 794 };
export const TICKET = { w: 420, h: 1000 };

export const Body = ({ children }: { children: ReactNode }) => <div className="body">{children}</div>;
export const companyName = (r: R) => r.d.company.name || 'Nome da empresa';
export const clientName = (r: R) => r.d.client.name || 'Nome do cliente';
export const status = (r: R) => STATUS_LABEL[r.d.status];
export const date = (r: R) => formatDate(r.d.date);
export const num = (r: R) => r.d.number || '—';
export const initials = (r: R) => companyName(r).split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export function Logo({ r, h = 56, w = 150, className = '' }: { r: R; h?: number; w?: number; className?: string }) {
  if (!r.d.company.logo) return null;
  return <img className={`logo ${className}`} src={r.d.company.logo} alt="" style={{ height: h, width: w }} />;
}
/** Logótipo, ou as iniciais quando a empresa não carregou nenhum. */
export function Badge({ r, size = 56, className = '' }: { r: R; size?: number; className?: string }) {
  return (
    <div className={`badge ${className}`} style={{ width: size, height: size, fontSize: size * 0.34 }}>
      {r.d.company.logo ? <img src={r.d.company.logo} alt="" /> : initials(r)}
    </div>
  );
}

export function CompanyInfo({ r, inline }: { r: R; inline?: boolean }) {
  const c = r.d.company;
  const lines = [c.address, c.phone, c.email, c.nif && `NIF: ${c.nif}`].filter(Boolean) as string[];
  if (inline) return <div className="info">{lines.join('  ·  ')}</div>;
  return <div className="info">{lines.map((l, i) => <div key={i}>{l}</div>)}</div>;
}
export function ClientInfo({ r }: { r: R }) {
  const c = r.d.client;
  return <div className="info">{[c.contact, c.email].filter(Boolean).map((l, i) => <div key={i}>{l}</div>)}</div>;
}
export const Desc = ({ r }: { r: R }) => (r.d.description ? <p className="desc">{r.d.description}</p> : null);

const itemRows = (r: R, idx: number[]) =>
  idx.map((i) => { const it = r.d.items[i]; return { i, key: it.id, name: it.name || 'Produto ou serviço', ...lineValues(it.qty, it.price) }; });

/** Alarga as colunas quando há valores grandes (calculado sobre todos os itens, igual em todas as páginas). */
function columnWidths(r: R, dense: boolean) {
  const all = r.d.items.map((i) => lineValues(i.qty, i.price));
  const px = (pick: 'unit' | 'total', min: number) => Math.max(min, Math.ceil(Math.max(0, ...all.map((v) => r.money(v[pick]).length)) * (dense ? 6.4 : 7.6)));
  return { '--wu': `${px('unit', dense ? 88 : 108)}px`, '--wt': `${px('total', dense ? 98 : 122)}px` } as CSSProperties;
}

/* ── Listas de produtos ───────────────────────────── */

export const Table = (variant: string, numbered = false, priceFirst = false) =>
  function TableItems({ r, idx }: { r: R; idx: number[] }) {
    const cls = `tr ${numbered ? 'numbered' : ''} ${priceFirst ? 'pricefirst' : ''}`;
    return (
      <div className={`tbl ${variant}`} style={columnWidths(r, variant === 'v-dense')}>
        <div className={`${cls} th`}>
          {numbered && <span>N.º</span>}
          <span>Descrição</span>
          <span className="q">Qtd.</span><span className="n u">Preço unit.</span><span className="n">Subtotal</span>
        </div>
        {itemRows(r, idx).map((x) => (
          <div className={cls} data-row key={x.key}>
            {numbered && <span>{x.i + 1}</span>}
            <span>{x.name}</span>
            <span className="q">{formatQty(x.qty)}</span><span className="n u">{r.money(x.unit)}</span><span className="n">{r.money(x.total)}</span>
          </div>
        ))}
      </div>
    );
  };

export const List = (variant: string) =>
  function ListItems({ r, idx }: { r: R; idx: number[] }) {
    return (
      <div className={`lst ${variant}`}>
        {itemRows(r, idx).map((x) => (
          <div className="li" data-row key={x.key}>
            <span className="mark">{variant === 'feed' ? '↗' : String(x.i + 1).padStart(2, '0')}</span>
            <span className="what"><b>{x.name}</b><small>{formatQty(x.qty)} × {r.money(x.unit)}</small></span>
            <span className="n">{r.money(x.total)}</span>
          </div>
        ))}
      </div>
    );
  };

/* ── Blocos finais ────────────────────────────────── */

export function Totals({ r, variant = 'plain', totalLabel = 'Total' }: { r: R; variant?: string; totalLabel?: string }) {
  const { t, money, d } = r;
  return (
    <div className={`totals ${variant}`}>
      <div className="tl"><span>Subtotal</span><span>{money(t.subtotal)}</span></div>
      {t.discount > 0 && <div className="tl"><span>Desconto</span><span>−{money(t.discount)}</span></div>}
      <div className="tl grand"><span>{totalLabel}</span><span>{money(t.total)}</span></div>
      {d.status === 'partial' && (
        <>
          <div className="tl"><span>Valor pago</span><span>{money(t.paid)}</span></div>
          <div className="tl"><span>Em falta</span><span>{money(t.balance)}</span></div>
        </>
      )}
    </div>
  );
}
export function Payment({ r, variant = '' }: { r: R; variant?: string }) {
  return (
    <div className={`pay ${variant}`}>
      <h4>Pagamento</h4>
      <div><b>{r.d.method}</b> · {status(r)}</div>
      {r.d.paymentDetails && <div className="pre">{r.d.paymentDetails}</div>}
    </div>
  );
}
export const Notes = ({ r }: { r: R }) =>
  r.d.notes ? <div className="notes"><h4>Observações</h4><div className="pre">{r.d.notes}</div></div> : null;

export function Signature({ r, both }: { r: R; both?: boolean }) {
  if (!r.d.footer.showSign && !both) return null;
  return (
    <div className="signs">
      <div className="sign"><div className="signline" /><b>{r.d.footer.signName || companyName(r)}</b><small>Quem recebeu</small></div>
      {both && <div className="sign"><div className="signline" /><b>{clientName(r)}</b><small>Cliente</small></div>}
    </div>
  );
}
export function Foot({ r, page, pages }: { r: R; page: number; pages: number }) {
  return (
    <footer className="foot">
      {r.d.footer.message && <div className="msg">{r.d.footer.message}</div>}
      {r.d.footer.extra && <div className="pre">{r.d.footer.extra}</div>}
      <div className="legal">
        <span>Comprovativo comercial simples. Não substitui uma fatura fiscal.</span>
        {pages > 1 && <span className="pg">Página {page} de {pages}</span>}
      </div>
    </footer>
  );
}
/** Cabeçalho reduzido das páginas seguintes. */
export const Cont = ({ r }: { r: R }) => (
  <div className="cont"><b>{companyName(r)}</b><span>Recibo {num(r)} · {clientName(r)} (continuação)</span></div>
);

export const std = (r: R, totalsVariant = 'plain', payVariant = '') => [
  <Totals r={r} variant={totalsVariant} />,
  <Payment r={r} variant={payVariant} />,
  r.d.notes && <Notes r={r} />,
  r.d.footer.showSign && <Signature r={r} />,
];
