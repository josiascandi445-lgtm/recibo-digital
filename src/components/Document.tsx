import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import { onColor, readableOn } from '../lib/color';
import { paginate, type PagePlan } from '../lib/paginate';
import type { ReceiptData } from '../lib/types';
import { makeR, type Template } from '../templates/parts';

function themeVars(t: Template, d: ReceiptData): CSSProperties {
  const p = d.primary ?? t.primary, s = d.secondary ?? t.secondary;
  return {
    width: t.w, height: t.h,
    '--paper': t.paper, '--p': p, '--on-p': onColor(p), '--p-ink': readableOn(p, t.paper),
    '--s': s, '--on-s': onColor(s),
  } as CSSProperties;
}

interface PageProps { template: Template; data: ReceiptData; rows: number[]; blocks: number[]; page: number; pages: number }

export function DocPage({ template, data, rows, blocks, page, pages }: PageProps) {
  const r = makeR(data);
  const all = template.blocks(r).filter(Boolean);
  const safeRows = rows.filter((i) => i < data.items.length);
  const { Frame, Items } = template;
  return (
    <div className={`doc-page t-${template.id}`} style={themeVars(template, data)}>
      <Frame r={r} first={page === 1} page={page} pages={pages}>
        {safeRows.length > 0 && <div data-items><Items r={r} idx={safeRows} /></div>}
        {blocks.filter((i) => i < all.length).map((i) => <div data-block key={i}>{all[i]}</div>)}
      </Frame>
    </div>
  );
}

export function ScaledPage({ template, scale, children }: { template: Template; scale: number; children: ReactNode }) {
  return (
    <div className="sheet-wrap" style={{ width: template.w * scale, height: template.h * scale }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: template.w, height: template.h }}>{children}</div>
    </div>
  );
}

const height = (el: Element) => el.getBoundingClientRect().height + parseFloat(getComputedStyle(el).marginBottom || '0');

/**
 * Mede o recibo numa cópia invisível e reparte-o por páginas.
 * As páginas visíveis são as mesmas que são exportadas.
 */
export const Pages = memo(function Pages({ template, data, width, ref, onCount }: {
  template: Template; data: ReceiptData; width: number; ref?: Ref<HTMLDivElement>; onCount?: (n: number) => void;
}) {
  const probe = useRef<HTMLDivElement>(null);
  const [plan, setPlan] = useState<PagePlan[]>([{ rows: [], blocks: [] }]);
  const [fontTick, setFontTick] = useState(0);
  const r = makeR(data);
  const allRows = useMemo(() => data.items.map((_, i) => i), [data.items]);
  const blockCount = template.blocks(r).filter(Boolean).length;
  const allBlocks = Array.from({ length: blockCount }, (_, i) => i);

  useEffect(() => {
    const bump = () => setFontTick((n) => n + 1);
    document.fonts.ready.then(bump);
    document.fonts.addEventListener('loadingdone', bump);
    return () => document.fonts.removeEventListener('loadingdone', bump);
  }, []);

  useLayoutEffect(() => {
    const [a, b] = Array.from(probe.current!.children) as HTMLElement[];
    const rows = Array.from(a.querySelectorAll('[data-row]')).map(height);
    const items = a.querySelector('[data-items]');
    const next = paginate({
      avail1: a.querySelector('.body')!.clientHeight - 2,
      avail2: b.querySelector('.body')!.clientHeight - 2,
      overhead: items ? height(items) - rows.reduce((x, y) => x + y, 0) : 0,
      rows,
      blocks: Array.from(a.querySelectorAll('[data-block]')).map(height),
    });
    setPlan((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    onCount?.(next.length);
  }, [template, data, fontTick, onCount]);

  const scale = Math.min(1, width / template.w) || 0.1;
  return (
    <>
      <div className="probe" ref={probe} aria-hidden="true">
        <DocPage template={template} data={data} rows={allRows} blocks={allBlocks} page={1} pages={2} />
        <DocPage template={template} data={data} rows={[]} blocks={[]} page={2} pages={2} />
      </div>
      <div className="pages" ref={ref}>
        {plan.map((p, i) => (
          <ScaledPage key={i} template={template} scale={scale}>
            <DocPage template={template} data={data} rows={p.rows} blocks={p.blocks} page={i + 1} pages={plan.length} />
          </ScaledPage>
        ))}
      </div>
    </>
  );
});

/** Largura disponível de um elemento, atualizada quando muda. */
export function useWidth<T extends HTMLElement>(initial = 320) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(initial);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => { const cs = getComputedStyle(el); const x = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (x > 0) setW(x); };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}
