import { useCallback, useDeferredValue, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { LuChevronDown, LuDownload, LuFileImage, LuFileText, LuImagePlus, LuPlus, LuTrash2, LuEye, LuPencil } from 'react-icons/lu';
import { formatDate, lineValues, parseNumber, totals } from '../lib/calc';
import { emptyData, METHODS, newItem, sampleData, STATUS_LABEL } from '../lib/data';
import { exportPages, fileName, type Format } from '../lib/export';
import { readLogo } from '../lib/logo';
import { CURRENCIES, formatMoney } from '../lib/money';
import { clearDraft, isSaving, loadDraft, saveDraft, setSaving } from '../lib/storage';
import type { Currency, DiscountType, Item, ReceiptData, Status } from '../lib/types';
import { getTemplate, TEMPLATES } from '../templates';
import { ColorPicker } from './ColorPicker';
import { DocPage, Pages, ScaledPage, useWidth } from './Document';
import { Field, Modal, Spinner } from './ui';

const SAMPLE = sampleData();

function Section({ n, id, title, open, setOpen, children }: { n: number; id: string; title: string; open: string; setOpen: (s: string) => void; children: ReactNode }) {
  const on = open === id;
  return (
    <section className={`section ${on ? 'open' : ''}`}>
      <button type="button" className="section-head" aria-expanded={on} onClick={(e) => {
        setOpen(on ? '' : id);
        const el = e.currentTarget;
        if (!on) requestAnimationFrame(() => el.scrollIntoView({ block: 'nearest' }));
      }}>
        <span className="n">{n}</span>{title}<LuChevronDown className="chev" />
      </button>
      {on && <div className="section-body">{children}</div>}
    </section>
  );
}

function TemplateGrid({ current, onPick }: { current: string; onPick: (id: string) => void }) {
  return (
    <div className="tpl-grid">
      {TEMPLATES.map((t) => (
        <button type="button" key={t.id} className={`tpl ${t.id === current ? 'selected' : ''}`} onClick={() => onPick(t.id)}>
          <Thumb id={t.id} />
          <b>{t.name}</b><small>{t.style}</small>
        </button>
      ))}
    </div>
  );
}
export function Thumb({ id, width = 132 }: { id: string; width?: number }) {
  const t = getTemplate(id);
  const data = { ...SAMPLE, primary: null, secondary: null };
  const blocks = t.blocks({ d: data, t: totals(data), money: (c) => formatMoney(c, data.currency) }).filter(Boolean).map((_, i) => i);
  return (
    <span className="thumb" style={{ width, height: width * 1.414 }} aria-hidden="true">
      <ScaledPage template={t} scale={width / t.w}><DocPage template={t} data={data} rows={[0, 1, 2]} blocks={blocks} page={1} pages={1} /></ScaledPage>
    </span>
  );
}

export function Editor() {
  const [data, setData] = useState<ReceiptData>(loadDraft);
  const [open, setOpen] = useState('modelo');
  const [tab, setTab] = useState<'edit' | 'view'>('edit');
  const [previewing, setPreviewing] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [uploading, setUploading] = useState(false);
  const [logoError, setLogoError] = useState('');
  const [saving, setSavingState] = useState(isSaving);
  const [saveFailed, setSaveFailed] = useState(false);
  const [pageCount, setPageCount] = useState(1);
  const [confirmNew, setConfirmNew] = useState(false);
  const pagesRef = useRef<HTMLDivElement>(null);
  const [stageRef, stageW] = useWidth<HTMLDivElement>(560);
  const deferred = useDeferredValue(data);

  const template = getTemplate(data.templateId);
  const sums = totals(data);
  const money = (c: number) => formatMoney(c, data.currency);

  useEffect(() => { const id = setTimeout(() => setSaveFailed(!saveDraft(data)), 350); return () => clearTimeout(id); }, [data, saving]);
  // Garante que nada se perde se a página for fechada antes do atraso acima.
  const latest = useRef(data); latest.current = data;
  useEffect(() => { const flush = () => saveDraft(latest.current); window.addEventListener('pagehide', flush); return () => { flush(); window.removeEventListener('pagehide', flush); }; }, []);

  const set = (patch: Partial<ReceiptData>) => setData((d) => ({ ...d, ...patch }));
  const setIn = <K extends 'company' | 'client' | 'footer'>(key: K, patch: Partial<ReceiptData[K]>) => setData((d) => ({ ...d, [key]: { ...d[key], ...patch } }));
  const setItem = (id: string, patch: Partial<Item>) => setData((d) => ({ ...d, items: d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  const removeItem = (id: string) => setData((d) => ({ ...d, items: d.items.length > 1 ? d.items.filter((i) => i.id !== id) : [newItem()] }));
  const text = (value: string, on: (v: string) => void, props: Record<string, unknown> = {}) =>
    <input value={value} onChange={(e) => on(e.target.value)} maxLength={60} {...props} />;

  const onLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLogoError(''); setUploading(true);
    try { setIn('company', { logo: await readLogo(file) }); }
    catch (err) { setLogoError(err instanceof Error ? err.message : 'Não foi possível ler a imagem.'); }
    finally { setUploading(false); }
  };

  const runExport = async (format: Format) => {
    setError(''); setDone(''); setProgress('A preparar…');
    try {
      await new Promise((r) => setTimeout(r, 60)); // deixa aparecer o estado de carregamento
      const nodes = Array.from(pagesRef.current!.querySelectorAll<HTMLElement>('.doc-page'));
      await exportPages(nodes, format, fileName(data.number), setProgress);
      setDone(format !== 'pdf' && nodes.length > 1 ? `Descarregado um ZIP com ${nodes.length} imagens.` : 'Ficheiro descarregado.');
    } catch (err) {
      console.error(err);
      setError('Não foi possível exportar o recibo. Os seus dados continuam guardados — tente de novo.');
    } finally { setProgress(''); }
  };

  const newReceipt = () => {
    const next = data.number.replace(/(\d+)(\D*)$/, (_, n: string, tail: string) => String(Number(n) + 1).padStart(n.length, '0') + tail);
    const e = emptyData();
    setData({ ...data, client: e.client, items: e.items, description: '', notes: '', discountType: 'none', discountValue: '', amountPaid: '', paymentDetails: data.paymentDetails, status: 'paid', date: e.date, number: next });
    setConfirmNew(false); setOpen('cliente');
  };

  const onCount = useCallback((n: number) => setPageCount(n), []);
  const missing = [!data.company.name && 'nome da empresa', !data.client.name && 'nome do cliente', !data.items.some((i) => i.name && parseNumber(i.price) > 0) && 'produtos com preço'].filter(Boolean);
  const color = (which: 'primary' | 'secondary') => data[which] ?? template[which];
  const [picking, setPicking] = useState<'primary' | 'secondary'>('primary');
  const sec = { open, setOpen };

  return (
    <div className={`editor tab-${tab}`}>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'edit'} onClick={() => setTab('edit')}><LuPencil /> Editar</button>
        <button role="tab" aria-selected={tab === 'view'} onClick={() => setTab('view')}><LuEye /> Pré-visualizar</button>
      </div>

      <div className="form">
        <div className="form-top">
          <h1>Novo recibo</h1>
          <button type="button" className="link" onClick={() => setConfirmNew(true)}>Começar outro</button>
        </div>

        <Section n={1} id="modelo" title="Modelo" {...sec}>
          <p className="help">Toque num modelo para o pré-visualizar com os seus dados.</p>
          <TemplateGrid current={data.templateId} onPick={setPreviewing} />
        </Section>

        <Section n={2} id="empresa" title="Dados da empresa" {...sec}>
          <div className="grid">
            <Field label="Nome comercial" wide>{text(data.company.name, (v) => setIn('company', { name: v }), { autoComplete: 'organization' })}</Field>
            <div className="logo-field wide">
              <div className="logo-box">{uploading ? <Spinner /> : data.company.logo ? <img src={data.company.logo} alt="Logótipo carregado" /> : <LuImagePlus />}</div>
              <div>
                <label className="btn secondary">
                  {data.company.logo ? 'Trocar logótipo' : 'Carregar logótipo'}
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onLogo} className="sr-only" />
                </label>
                {data.company.logo && <button type="button" className="link danger" onClick={() => setIn('company', { logo: '' })}>Remover</button>}
                <small>PNG, JPG ou WEBP, até 2 MB. Fica apenas neste dispositivo.</small>
                {logoError && <p className="error" role="alert">{logoError}</p>}
              </div>
            </div>
            <Field label="Telefone">{text(data.company.phone, (v) => setIn('company', { phone: v }), { type: 'tel', maxLength: 30 })}</Field>
            <Field label="Email">{text(data.company.email, (v) => setIn('company', { email: v }), { type: 'email' })}</Field>
            <Field label="Endereço" wide>{text(data.company.address, (v) => setIn('company', { address: v }), { maxLength: 90 })}</Field>
            <Field label="NIF (se aplicável)">{text(data.company.nif, (v) => setIn('company', { nif: v }), { maxLength: 24 })}</Field>
          </div>
        </Section>

        <Section n={3} id="cliente" title="Dados do cliente e do recibo" {...sec}>
          <div className="grid">
            <Field label="Nome do cliente" wide>{text(data.client.name, (v) => setIn('client', { name: v }))}</Field>
            <Field label="Contacto">{text(data.client.contact, (v) => setIn('client', { contact: v }), { maxLength: 30 })}</Field>
            <Field label="Email (opcional)">{text(data.client.email, (v) => setIn('client', { email: v }), { type: 'email' })}</Field>
            <Field label="Número do recibo">{text(data.number, (v) => set({ number: v }), { maxLength: 20 })}</Field>
            <Field label="Data" hint={formatDate(data.date)}><input type="date" value={data.date} onChange={(e) => set({ date: e.target.value })} /></Field>
            <Field label="Descrição da venda ou serviço" wide><textarea rows={2} maxLength={160} value={data.description} onChange={(e) => set({ description: e.target.value })} /></Field>
          </div>
        </Section>

        <Section n={4} id="itens" title="Produtos e serviços" {...sec}>
          <ol className="items">
            {data.items.map((it, i) => (
              <li key={it.id}>
                <div className="item-name">
                  <input aria-label={`Descrição do item ${i + 1}`} placeholder="Produto ou serviço" maxLength={120} value={it.name} onChange={(e) => setItem(it.id, { name: e.target.value })} />
                  <button type="button" className="icon-btn" aria-label={`Remover item ${i + 1}`} onClick={() => removeItem(it.id)}><LuTrash2 /></button>
                </div>
                <div className="item-nums">
                  <Field label="Qtd."><input inputMode="decimal" maxLength={8} value={it.qty} onChange={(e) => setItem(it.id, { qty: e.target.value })} /></Field>
                  <Field label="Preço unitário"><input inputMode="decimal" placeholder="0" maxLength={15} value={it.price} onChange={(e) => setItem(it.id, { price: e.target.value })} /></Field>
                  <div className="sub"><span>Subtotal</span><output>{money(lineValues(it.qty, it.price).total)}</output></div>
                </div>
              </li>
            ))}
          </ol>
          <button type="button" className="btn secondary full" onClick={() => set({ items: [...data.items, newItem()] })}><LuPlus /> Adicionar item</button>
          <div className="grid">
            <Field label="Desconto">
              <select value={data.discountType} onChange={(e) => set({ discountType: e.target.value as DiscountType })}>
                <option value="none">Sem desconto</option><option value="percent">Percentagem (%)</option><option value="fixed">Valor fixo</option>
              </select>
            </Field>
            {data.discountType !== 'none' && <Field label={data.discountType === 'percent' ? 'Percentagem' : 'Valor'}>
              <input inputMode="decimal" maxLength={15} value={data.discountValue} onChange={(e) => set({ discountValue: e.target.value })} />
            </Field>}
          </div>
          <dl className="summary">
            <dt>Subtotal</dt><dd>{money(sums.subtotal)}</dd>
            {sums.discount > 0 && <><dt>Desconto</dt><dd>−{money(sums.discount)}</dd></>}
            <dt className="t">Total</dt><dd className="t">{money(sums.total)}</dd>
          </dl>
        </Section>

        <Section n={5} id="pagamento" title="Pagamento" {...sec}>
          <div className="grid">
            <Field label="Moeda" wide>
              <select value={data.currency} onChange={(e) => set({ currency: e.target.value as Currency })}>
                {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
              </select>
            </Field>
            <Field label="Método de pagamento"><select value={data.method} onChange={(e) => set({ method: e.target.value })}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select></Field>
            <Field label="Estado"><select value={data.status} onChange={(e) => set({ status: e.target.value as Status })}>{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
            {data.status === 'partial' && <Field label="Valor já pago" wide><input inputMode="decimal" maxLength={15} value={data.amountPaid} onChange={(e) => set({ amountPaid: e.target.value })} /></Field>}
            <Field label="Detalhes (IBAN, referência…)" wide><textarea rows={2} maxLength={160} value={data.paymentDetails} onChange={(e) => set({ paymentDetails: e.target.value.split('\n').slice(0, 4).join('\n') })} /></Field>
            <Field label="Observações" wide><textarea rows={3} maxLength={500} value={data.notes} onChange={(e) => set({ notes: e.target.value.split('\n').slice(0, 8).join('\n') })} /></Field>
          </div>
        </Section>

        <Section n={6} id="cores" title="Personalização" {...sec}>
          <div className="seg">
            {(['primary', 'secondary'] as const).map((k) => (
              <button type="button" key={k} aria-pressed={picking === k} onClick={() => setPicking(k)}>
                <i style={{ background: color(k) }} />{k === 'primary' ? 'Cor principal' : 'Cor secundária'}
              </button>
            ))}
          </div>
          <ColorPicker key={picking} value={color(picking)} onChange={(hex) => set({ [picking]: hex })} />
          <p className="help">O texto ajusta-se automaticamente para se manter legível.</p>
          <button type="button" className="link" onClick={() => set({ primary: null, secondary: null })}>Repor cores do modelo</button>
        </Section>

        <Section n={7} id="rodape" title="Rodapé" {...sec}>
          <div className="grid">
            <Field label="Mensagem" wide>{text(data.footer.message, (v) => setIn('footer', { message: v }), { maxLength: 80 })}</Field>
            <Field label="Texto adicional" wide><textarea rows={2} maxLength={160} value={data.footer.extra} onChange={(e) => setIn('footer', { extra: e.target.value.split('\n').slice(0, 3).join('\n') })} /></Field>
            <label className="check wide"><input type="checkbox" checked={data.footer.showSign} onChange={(e) => setIn('footer', { showSign: e.target.checked })} /> Mostrar linha de assinatura</label>
            {(data.footer.showSign || data.templateId === 'assinatura') && <Field label="Nome de quem assina" wide>{text(data.footer.signName, (v) => setIn('footer', { signName: v }))}</Field>}
          </div>
        </Section>

        <div className="privacy">
          <label className="check"><input type="checkbox" checked={saving} onChange={(e) => { setSaving(e.target.checked); setSavingState(e.target.checked); }} /> Guardar rascunho neste dispositivo</label>
          <p>Serve apenas para não perder o trabalho se fechar a página. Nada é enviado para servidores. Num computador partilhado, desligue esta opção.</p>
          <button type="button" className="link danger" onClick={() => { clearDraft(); setData(emptyData()); }}>Apagar os dados guardados</button>
          {saveFailed && saving && <p className="error">Não foi possível guardar o rascunho neste navegador.</p>}
          <p>A Recibo Digital permite criar recibos personalizados para registar pagamentos, vendas e serviços de forma simples e organizada. Os documentos gerados destinam-se a registos e comprovativos comerciais simples. Não substituem documentos fiscais oficiais nem sistemas de faturação certificados.</p>
        </div>
      </div>

      <div className="preview">
        <div className="preview-bar">
          <span><b>{template.name}</b> · {pageCount} {pageCount === 1 ? 'página' : 'páginas'}</span>
          <button type="button" className="btn primary desktop-only" onClick={() => setExporting(true)}><LuDownload /> Descarregar</button>
        </div>
        <div className="stage" ref={stageRef}>
          <Pages ref={pagesRef} template={getTemplate(deferred.templateId)} data={deferred} width={Math.min(stageW, 680)} onCount={onCount} />
        </div>
      </div>

      <div className="bottom-bar">
        <div><small>Total</small><b>{money(sums.total)}</b></div>
        <button type="button" className="btn primary" onClick={() => setExporting(true)}><LuDownload /> Descarregar</button>
      </div>

      {previewing && (
        <Modal title={getTemplate(previewing).name} onClose={() => setPreviewing(null)}
          footer={<button type="button" className="btn primary full" onClick={() => { set({ templateId: previewing, primary: null, secondary: null }); setPreviewing(null); }}>Usar este modelo</button>}>
          <ModalPreview data={{ ...(data.company.name || data.items[0].name ? data : SAMPLE), templateId: previewing, primary: null, secondary: null }} />
        </Modal>
      )}

      {exporting && (
        <Modal title="Descarregar recibo" onClose={() => { setExporting(false); setDone(''); setError(''); }}>
          {missing.length > 0 && <p className="notice">Ainda falta: {missing.join(', ')}. Pode descarregar mesmo assim.</p>}
          <div className="formats">
            {([['pdf', 'PDF', 'Para imprimir ou enviar'], ['png', 'PNG', 'Imagem com máxima nitidez'], ['jpg', 'JPG', 'Imagem mais leve']] as const).map(([f, name, hint]) => (
              <button type="button" key={f} disabled={!!progress} onClick={() => runExport(f)}>
                {f === 'pdf' ? <LuFileText /> : <LuFileImage />}<b>{name}</b><small>{hint}</small>
              </button>
            ))}
          </div>
          <div className="status" role="status">
            {progress && <><Spinner /> {progress}</>}
            {done && <span className="ok">{done}</span>}
            {error && <span className="error">{error}</span>}
          </div>
        </Modal>
      )}

      {confirmNew && (
        <Modal title="Começar outro recibo?" onClose={() => setConfirmNew(false)}
          footer={<button type="button" className="btn primary full" onClick={newReceipt}>Começar outro recibo</button>}>
          <p>Os dados do cliente e os itens são limpos. Os dados da empresa, o logótipo e o modelo mantêm-se, e o número avança.</p>
        </Modal>
      )}
    </div>
  );
}

function ModalPreview({ data }: { data: ReceiptData }) {
  const [ref, w] = useWidth<HTMLDivElement>(300);
  return <div ref={ref} className="modal-preview"><Pages template={getTemplate(data.templateId)} data={data} width={w} /></div>;
}
