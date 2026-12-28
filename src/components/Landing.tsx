import { LuArrowRight } from 'react-icons/lu';
import { Thumb } from './Editor';
import { useWidth } from './Document';

export function Landing() {
  const [ref, w] = useWidth<HTMLDivElement>(360);
  const tw = Math.min(210, (w - 24) / 3);
  return (
    <main className="landing">
      <section className="hero">
        <div>
          <h1>Recibos com a cara do seu negócio.</h1>
          <p>Preencha os dados, escolha um de 20 modelos e descarregue em PDF, PNG ou JPG. Grátis e sem criar conta.</p>
          <a className="btn primary big" href="#/editor">Criar recibo <LuArrowRight /></a>
        </div>
        <div className="demo" ref={ref} aria-label="Exemplos de recibos">
          <Thumb id="encomenda" width={tw} /><Thumb id="corporativo" width={tw} /><Thumb id="noite" width={tw} />
        </div>
      </section>

      <section className="band">
        <h2>Como funciona</h2>
        <ol className="steps">
          <li><b>Preencha</b><span>Empresa, cliente, produtos ou serviços e forma de pagamento. Os totais são calculados enquanto escreve.</span></li>
          <li><b>Personalize</b><span>Escolha o modelo, as cores e carregue o seu logótipo. O recibo muda à sua frente.</span></li>
          <li><b>Descarregue</b><span>PDF para imprimir, PNG ou JPG para enviar pelo WhatsApp. Listas longas passam para novas páginas.</span></li>
        </ol>
      </section>

      <section className="band">
        <h2>Vantagens</h2>
        <dl className="perks">
          <div><dt>Os dados ficam consigo</dt><dd>Tudo é processado no seu navegador. Não recolhemos informação dos recibos.</dd></div>
          <div><dt>Funciona sem Internet</dt><dd>Depois da primeira visita, pode continuar a criar e descarregar recibos mesmo sem ligação.</dd></div>
          <div><dt>Quatro moedas</dt><dd>Kwanza, real, dólar e euro, cada um com o seu formato.</dd></div>
          <div><dt>Sem custos</dt><dd>Sem registo, sem subscrição, sem pagamentos.</dd></div>
        </dl>
      </section>

      <p className="disclaimer">A Recibo Digital permite criar recibos personalizados para registar pagamentos, vendas e serviços de forma simples e organizada. Os documentos gerados destinam-se a registos e comprovativos comerciais simples. Não substituem documentos fiscais oficiais nem sistemas de faturação certificados.</p>
      <footer className="site-foot">Recibo Digital é uma ferramenta <b>Bug Shop Apps</b>.</footer>
    </main>
  );
}
