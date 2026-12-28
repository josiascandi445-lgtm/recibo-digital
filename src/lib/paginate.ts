export interface PagePlan { rows: number[]; blocks: number[] }
export interface Measures { avail1: number; avail2: number; overhead: number; rows: number[]; blocks: number[] }

/** Distribui linhas e blocos finais (totais, pagamento, notas…) pelas páginas, sem cortar nenhum. */
export function paginate({ avail1, avail2, overhead, rows, blocks }: Measures): PagePlan[] {
  const pages: PagePlan[] = [{ rows: [], blocks: [] }];
  let used = 0;
  const page = () => pages[pages.length - 1];
  const avail = () => (pages.length === 1 ? avail1 : avail2);
  const empty = () => !page().rows.length && !page().blocks.length;
  const next = () => { pages.push({ rows: [], blocks: [] }); used = 0; };

  rows.forEach((h, i) => {
    const need = () => h + (page().rows.length ? 0 : overhead);
    if (used + need() > avail() && (!empty() || pages.length === 1)) next();
    used += need();
    page().rows.push(i);
  });

  blocks.forEach((h, i) => {
    if (used + h > avail() && (!empty() || pages.length === 1)) {
      // Evita uma página só com totais: leva consigo a última linha.
      const prev = page();
      const last = prev.rows[prev.rows.length - 1];
      const carry = i === 0 && prev.rows.length > 1 && overhead + rows[last] + h <= avail2;
      if (carry) prev.rows.pop();
      next();
      if (carry) { page().rows.push(last); used = overhead + rows[last]; }
    }
    used += h;
    page().blocks.push(i);
  });
  return pages;
}
