import {
  A4, A5, TICKET, Badge, Body, ClientInfo, CompanyInfo, Cont, Desc, Foot, List, Logo, Notes, Payment, Signature, std, Table, Totals,
  clientName, companyName, date, num, status, type FrameProps, type R, type Template,
} from './parts';

const Page = ({ children, className = '' }: { children: React.ReactNode; className?: string }) =>
  <div className={`inner ${className}`}>{children}</div>;

const Party = ({ label, r, who }: { label: string; r: R; who: 'company' | 'client' }) => (
  <div className="party">
    <h4>{label}</h4>
    <strong>{who === 'company' ? companyName(r) : clientName(r)}</strong>
    {who === 'company' ? <CompanyInfo r={r} /> : <ClientInfo r={r} />}
  </div>
);

/* 1 */
const essencial: Template = {
  id: 'essencial', name: 'Essencial', style: 'Minimalista', ...A4, paper: '#ffffff', primary: '#111111', secondary: '#8a8a8a',
  Frame: ({ r, first, page, pages, children }: FrameProps) => (
    <Page>
      {first ? <header>
        <div className="row between top">
          <div><h1>Recibo</h1><div className="muted">{num(r)} · {date(r)}</div></div>
          <Logo r={r} className="right" />
        </div>
        <div className="cols3">
          <Party label="De" r={r} who="company" />
          <Party label="Para" r={r} who="client" />
          <div className="party"><h4>Estado</h4><strong className="accent">{status(r)}</strong></div>
        </div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-hair'),
  blocks: (r) => std(r, 'narrow'),
};

/* 2 */
const capa: Template = {
  id: 'capa', name: 'Capa', style: 'Cabeçalho visual', ...A4, paper: '#ffffff', primary: '#e4586e', secondary: '#9fd0de',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="banner"><i /><i /><i /><i /><i /></div>
        <div className="row between capa-title">
          <div><h1>RECIBO</h1><b>{num(r)}</b></div>
          <Badge r={r} size={68} className="round" />
        </div>
        <div className="cols3">
          <Party label="Emitido por" r={r} who="company" />
          <Party label="Recebido de" r={r} who="client" />
          <div className="party end"><h4>Data</h4><div>{date(r)}</div><h4>Estado</h4><div>{status(r)}</div></div>
        </div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-lines'),
  blocks: (r) => std(r, 'narrow'),
};

/* 3 */
const noite: Template = {
  id: 'noite', name: 'Noite', style: 'Escuro', ...A4, paper: '#000000', primary: '#39ff14', secondary: '#ffffff',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="row between top">
          <div className="row gap"><h1>Recibo</h1><span className="chip">#{num(r)}</span></div>
          <div className="right"><div>Data: {date(r)}</div><div>{status(r)}</div></div>
        </div>
        <div className="row between mid">
          <div className="party"><h4>Recebido de:</h4><div>{clientName(r)}</div><ClientInfo r={r} /></div>
          <div className="d-brand"><Logo r={r} h={76} w={110} /><div><div className="bn">{companyName(r)}</div><CompanyInfo r={r} /></div></div>
        </div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-band', false, true),
  blocks: (r) => std(r, 'bandtotal'),
};

/* 4 */
const retro: Template = {
  id: 'retro', name: 'Retro', style: 'Colorido', ...A4, paper: '#f1e9c8', primary: '#e8744f', secondary: '#f4cc4f',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="retro-top">
          <div className="row between"><h1>Recibo</h1><div className="pill">{r.d.company.logo ? <Logo r={r} h={30} w={90} /> : null}<span>{companyName(r)}</span></div></div>
          <CompanyInfo r={r} inline />
        </div>
        <div className="retro-card">
          <div className="grow"><h4>Recebido de</h4><div className="big">{clientName(r)}</div><ClientInfo r={r} /></div>
          <div className="right"><h4>N.º {num(r)}</h4><div>{date(r)}</div><div>{status(r)}</div><span className="chip">{r.money(r.t.total)}</span></div>
        </div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-pillhead'),
  blocks: (r) => [
    <Totals r={r} variant="pilltotal" />,
    <div className="boxes"><Payment r={r} variant="box-a" />{r.d.notes && <div className="box-b"><Notes r={r} /></div>}</div>,
    r.d.footer.showSign && <div className="script"><Signature r={r} /></div>,
  ],
};

/* 5 */
const obrigado: Template = {
  id: 'obrigado', name: 'Obrigado', style: 'Comercial', ...A4, paper: '#ffffff', primary: '#05a76f', secondary: '#eef0f2',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      <div className="sheet">
        {first ? <header>
          <div className="row between">
            <div className="row gap"><Badge r={r} size={44} className="round" /><b className="bn">{companyName(r)}</b></div>
            <div className="right"><b>{date(r)}</b><br /><b>#{num(r)}</b></div>
          </div>
          <h1>Obrigado!</h1>
          <div className="muted">Recebido de <b>{clientName(r)}</b>{r.d.client.contact && ` · ${r.d.client.contact}`}</div>
          <Desc r={r} />
          <div className="dash" />
        </header> : <Cont r={r} />}
        <Body>{children}</Body>
      </div>
      <CompanyInfo r={r} inline />
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: List('thumbs'),
  blocks: (r) => std(r, 'cut'),
};

/* 6 */
const encomenda: Template = {
  id: 'encomenda', name: 'Encomenda', style: 'Loja virtual', ...A4, paper: '#ffffff', primary: '#557a58', secondary: '#cbd8cb',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="d-hero"><Badge r={r} size={96} className="round" /><div className="bn">{companyName(r)}</div><CompanyInfo r={r} inline /></div>
        <h1>Olá, {clientName(r).split(' ')[0]}!</h1>
        <h2>Obrigado pela sua compra.</h2>
        <div className="dash" />
        <div className="row between"><span>Recibo {num(r)}</span><span>{date(r)} · {status(r)}</span></div>
        <Desc r={r} />
        <h3>Detalhes da encomenda</h3>
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: List('simple'),
  blocks: (r) => std(r, 'accentline'),
};

/* 7 */
const detalhe: Template = {
  id: 'detalhe', name: 'Detalhe', style: 'Moderno', ...A4, paper: '#ffffff', primary: '#2f7df6', secondary: '#e9eef5',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="row between"><div className="muted">{num(r)} <span className="tag">{status(r)}</span></div><Logo r={r} h={40} w={130} className="right" /></div>
        <div className="amount">{r.money(r.t.total)}</div>
        <div className="row gap40"><div><h4>Data</h4><b>{date(r)}</b></div><div><h4>Método</h4><b>{r.d.method}</b></div></div>
        <div className="cards2">
          <div className="card"><Party label="Cliente" r={r} who="client" /></div>
          <div className="card"><Party label="Empresa" r={r} who="company" /></div>
        </div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-cardtbl'),
  blocks: (r) => std(r, 'card', 'card'),
};

/* 8 */
const saldo: Template = {
  id: 'saldo', name: 'Saldo', style: 'Total em destaque', ...A4, paper: '#ffffff', primary: '#151517', secondary: '#f0f0f2',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="vault">
          <div className="row between"><b>{companyName(r)}</b><Badge r={r} size={40} className="round" /></div>
          <div className="lbl">Total do recibo</div>
          <div className="amount">{r.money(r.t.total)}</div>
          <span className="tag">{status(r)} · {r.d.method}</span>
        </div>
        <div className="row between meta">
          <div className="party"><h4>Cliente</h4><strong>{clientName(r)}</strong><ClientInfo r={r} /></div>
          <div className="right"><h4>Recibo</h4><strong>{num(r)}</strong><div>{date(r)}</div></div>
        </div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <CompanyInfo r={r} inline />
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: List('feed'),
  blocks: (r) => std(r),
};

/* 9 */
const corporativo: Template = {
  id: 'corporativo', name: 'Corporativo', style: 'Corporativo', ...A4, paper: '#ffffff', primary: '#15396b', secondary: '#e8eef7',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="corp-band">
          <div className="row gap"><Badge r={r} size={60} /><div><div className="bn">{companyName(r)}</div><CompanyInfo r={r} inline /></div></div>
        </div>
        <div className="corp-meta"><h1>Recibo</h1><div><small>Número</small><b>{num(r)}</b></div><div><small>Data</small><b>{date(r)}</b></div><div><small>Estado</small><b>{status(r)}</b></div></div>
        <div className="cards2">
          <div className="box"><Party label="Cliente" r={r} who="client" /></div>
          <div className="box"><h4>Referente a</h4><div>{r.d.description || 'Venda de produtos e serviços'}</div></div>
        </div>
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-zebra'),
  blocks: (r) => std(r, 'boxed'),
};

/* 10 */
const lateral: Template = {
  id: 'lateral', name: 'Lateral', style: 'Coluna lateral', ...A4, paper: '#ffffff', primary: '#0a6cf0', secondary: '#111111',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      <aside>
        <Badge r={r} size={72} />
        <div className="bn">{companyName(r)}</div>
        <CompanyInfo r={r} />
        {first && <>
          <h4>Cliente</h4><b>{clientName(r)}</b><ClientInfo r={r} />
          <h4>Pagamento</h4><b>{r.d.method}</b><div>{status(r)}</div><div className="pre">{r.d.paymentDetails}</div>
        </>}
      </aside>
      <div className="main">
        {first ? <header>
          <h1>Recibo</h1>
          <div className="row between"><b>{num(r)}</b><span>{date(r)}</span></div>
          <Desc r={r} />
        </header> : <Cont r={r} />}
        <Body>{children}</Body>
        <Foot r={r} page={page} pages={pages} />
      </div>
    </Page>
  ),
  Items: List('simple'),
  blocks: (r) => [<Totals r={r} variant="accentline" />, r.d.notes && <Notes r={r} />, r.d.footer.showSign && <Signature r={r} />],
};

/* 11 */
const elegante: Template = {
  id: 'elegante', name: 'Elegante', style: 'Elegante', ...A4, paper: '#fffdf8', primary: '#7a5a2e', secondary: '#cbb894',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <Logo r={r} h={64} w={180} className="center" />
        <div className="bn">{companyName(r)}</div>
        <CompanyInfo r={r} inline />
        <div className="double" />
        <h1>Recibo</h1>
        <div className="muted">N.º {num(r)} — {date(r)} — {status(r)}</div>
        <div className="to">Passado a <b>{clientName(r)}</b><ClientInfo r={r} /></div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-serif'),
  blocks: (r) => std(r, 'centered'),
};

/* 12 */
const detalhado: Template = {
  id: 'detalhado', name: 'Grelha', style: 'Tabela detalhada', ...A4, paper: '#ffffff', primary: '#0f6b5c', secondary: '#e3f0ed',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="formgrid">
          <div className="c span2 row gap"><Badge r={r} size={52} /><div><div className="bn">{companyName(r)}</div><CompanyInfo r={r} inline /></div></div>
          <div className="c title"><h1>Recibo</h1><b>{num(r)}</b></div>
          <div className="c"><h4>Cliente</h4>{clientName(r)}</div>
          <div className="c"><h4>Contacto</h4>{[r.d.client.contact, r.d.client.email].filter(Boolean).join(' · ') || '—'}</div>
          <div className="c"><h4>Data</h4>{date(r)}</div>
          <div className="c span2"><h4>Descrição</h4>{r.d.description || '—'}</div>
          <div className="c"><h4>Estado</h4>{status(r)}</div>
        </div>
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-grid', true),
  blocks: (r) => std(r, 'gridtotal', 'box'),
};

/* 13 */
const assinatura: Template = {
  id: 'assinatura', name: 'Declaração', style: 'Com assinatura', ...A4, paper: '#ffffff', primary: '#1d3f8f', secondary: '#c9d3ea',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="row between top"><div><Logo r={r} /><div className="bn">{companyName(r)}</div><CompanyInfo r={r} /></div>
          <div className="numbox"><small>Recibo n.º</small><b>{num(r)}</b></div></div>
        <p className="letter">
          Declaramos que recebemos de <u>{clientName(r)}</u>{' '}
          {r.d.status === 'pending' ? <>o pedido no valor de <u>{r.money(r.t.total)}</u>, com pagamento ainda pendente,</> : <>a quantia de <u>{r.money(r.t.paid)}</u> ({r.d.method}),</>}{' '}
          referente a {r.d.description ? <u>{r.d.description.trim().replace(/[.\s]+$/, '')}</u> : 'os itens abaixo'}.
        </p>
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-lines'),
  blocks: (r) => [
    <Totals r={r} variant="narrow" />,
    r.d.paymentDetails && <Payment r={r} />,
    r.d.notes && <Notes r={r} />,
    <div><div className="placedate">Data: {date(r)}</div><Signature r={r} both /></div>,
  ],
};

/* 14 */
const pagamento: Template = {
  id: 'pagamento', name: 'Pagamento', style: 'Pagamento em destaque', ...A4, paper: '#ffffff', primary: '#6236d9', secondary: '#f1edfc',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="row between top"><div className="row gap"><Badge r={r} size={52} /><div><div className="bn">{companyName(r)}</div><CompanyInfo r={r} /></div></div>
          <div className="right"><h1>Recibo</h1><div>{num(r)} · {date(r)}</div></div></div>
        <div className="paypanel">
          <div className="side"><small>{status(r)}</small><b>{r.money(r.d.status === 'pending' ? r.t.total : r.t.paid)}</b></div>
          <div className="grow"><h4>Método de pagamento</h4><div className="big">{r.d.method}</div><div className="pre">{r.d.paymentDetails}</div></div>
        </div>
        <div className="party"><h4>Cliente</h4><strong>{clientName(r)}</strong><ClientInfo r={r} /></div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-soft'),
  blocks: (r) => [<Totals r={r} variant="boxed" />, r.d.notes && <Notes r={r} />, r.d.footer.showSign && <Signature r={r} />],
};

/* 15 */
const talao: Template = {
  id: 'talao', name: 'Talão', style: 'Talão estreito', ...TICKET, paper: '#ffffff', primary: '#111111', secondary: '#d9d9d9',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      <div className="roll">
        {first ? <header>
          <Logo r={r} h={46} w={160} className="center" />
          <div className="bn">{companyName(r)}</div>
          <CompanyInfo r={r} />
          <div className="dash" />
          <div className="row between"><b>RECIBO {num(r)}</b><span>{date(r)}</span></div>
          <div className="left">Cliente: {clientName(r)}</div>
          {r.d.client.contact && <div className="left">Contacto: {r.d.client.contact}</div>}
          <Desc r={r} />
          <div className="dash" />
        </header> : <Cont r={r} />}
        <Body>{children}</Body>
        <Foot r={r} page={page} pages={pages} />
      </div>
    </Page>
  ),
  Items: List('ticket'),
  blocks: (r) => std(r, 'ticket'),
};

/* 16 */
const compacto: Template = {
  id: 'compacto', name: 'Compacto', style: 'Compacto (A5)', ...A5, paper: '#ffffff', primary: '#c2410c', secondary: '#fbeee6',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="row between top"><div className="row gap"><Badge r={r} size={38} /><div><div className="bn">{companyName(r)}</div><CompanyInfo r={r} /></div></div>
          <div className="stamp-no"><b>RECIBO</b><span>{num(r)}</span><span>{date(r)}</span></div></div>
        <div className="strip"><span><small>Cliente</small>{clientName(r)}</span><span><small>Contacto</small>{r.d.client.contact || '—'}</span><span><small>Estado</small>{status(r)}</span></div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-dense'),
  blocks: (r) => std(r, 'narrow'),
};

/* 17 */
const suico: Template = {
  id: 'suico', name: 'Suíço', style: 'Tipográfico', ...A4, paper: '#ffffff', primary: '#d81f26', secondary: '#111111',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <h1>recibo.</h1>
        <div className="grid4">
          <div><h4>Número</h4>{num(r)}<h4>Data</h4>{date(r)}</div>
          <Party label="Emissor" r={r} who="company" />
          <Party label="Cliente" r={r} who="client" />
          <div><Logo r={r} h={60} w={130} className="right" /><h4>Estado</h4><b className="accent">{status(r)}</b></div>
        </div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-thick'),
  blocks: (r) => std(r, 'huge'),
};

/* 18 */
const canhoto: Template = {
  id: 'canhoto', name: 'Canhoto', style: 'Com talão destacável', ...A4, paper: '#ffffff', primary: '#0e7490', secondary: '#e0f2f6',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="tabhead"><div className="tab">Recibo {num(r)}</div><div className="rule" /></div>
        <div className="row between top"><div><div className="bn">{companyName(r)}</div><CompanyInfo r={r} /></div><Logo r={r} h={60} w={140} className="right" /></div>
        <dl>
          <dt>Cliente</dt><dd>{clientName(r)} {r.d.client.contact && `· ${r.d.client.contact}`} {r.d.client.email && `· ${r.d.client.email}`}</dd>
          <dt>Data</dt><dd>{date(r)}</dd>
          {r.d.description && <><dt>Referente a</dt><dd>{r.d.description}</dd></>}
        </dl>
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: Table('v-soft'),
  blocks: (r) => [
    ...std(r, 'narrow'),
    <div className="stub">
      <div className="cutline">✂ destacar aqui</div>
      <div className="stubgrid">
        <div><h4>Talão do emissor</h4><b>{num(r)}</b><div>{date(r)}</div></div>
        <div><h4>Cliente</h4><b>{clientName(r)}</b><div>{r.d.method} · {status(r)}</div></div>
        <div className="right"><h4>Total</h4><b className="big">{r.money(r.t.total)}</b></div>
      </div>
    </div>,
  ],
};

/* 19 */
const selo: Template = {
  id: 'selo', name: 'Carimbo', style: 'Com carimbo de estado', ...A4, paper: '#ffffff', primary: '#1f7a3a', secondary: '#1a1a1a',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      <div className="frame">
        {first ? <header>
          <div className="row between top"><div className="row gap"><Badge r={r} size={56} className="round" /><div><div className="bn">{companyName(r)}</div><CompanyInfo r={r} /></div></div>
            <div className="seal"><b>{r.d.status === 'paid' ? 'PAGO' : r.d.status === 'pending' ? 'PENDENTE' : 'PARCIAL'}</b><span>{date(r)}</span></div></div>
          <h1>Recibo de pagamento <em>{num(r)}</em></h1>
          <div className="party"><h4>Recebido de</h4><strong>{clientName(r)}</strong><ClientInfo r={r} /></div>
          <Desc r={r} />
        </header> : <Cont r={r} />}
        <Body>{children}</Body>
        <Foot r={r} page={page} pages={pages} />
      </div>
    </Page>
  ),
  Items: Table('v-lines', true),
  blocks: (r) => std(r, 'framed'),
};

/* 20 */
const estudio: Template = {
  id: 'estudio', name: 'Estúdio', style: 'Bloco de cor', ...A4, paper: '#ffffff', primary: '#0a6cf0', secondary: '#ffd84d',
  Frame: ({ r, first, page, pages, children }) => (
    <Page>
      {first ? <header>
        <div className="split">
          <div className="colour"><Logo r={r} h={52} w={140} className="plate" /><div className="bn">{companyName(r)}</div><CompanyInfo r={r} /></div>
          <div className="meta"><h1>Recibo</h1><div className="huge">{num(r)}</div><div>{date(r)}</div><span className="chip">{status(r)}</span></div>
        </div>
        <div className="party"><h4>Para</h4><strong>{clientName(r)}</strong><ClientInfo r={r} /></div>
        <Desc r={r} />
      </header> : <Cont r={r} />}
      <Body>{children}</Body>
      <Foot r={r} page={page} pages={pages} />
    </Page>
  ),
  Items: List('blocks'),
  blocks: (r) => std(r, 'colorband'),
};

export const TEMPLATES: Template[] = [
  essencial, capa, noite, retro, obrigado, encomenda, detalhe, saldo, corporativo, lateral,
  elegante, detalhado, assinatura, pagamento, talao, compacto, suico, canhoto, selo, estudio,
];
export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
