import { LuWrench } from 'react-icons/lu';
import logo from '../assets/logo.png';
import './Paused.css';

/** Página mostrada enquanto o serviço está em pausa (ver src/pause.json). */
export function Paused() {
  return (
    <div className="paused">
      <header className="site-head">
        <span className="brand"><img src={logo} alt="" width={34} height={32} /><span>Recibo Digital</span></span>
      </header>
      <main>
        <span className="paused-icon" aria-hidden="true"><LuWrench /></span>
        <h1>Serviço temporariamente pausado.</h1>
        <p>Estamos a realizar uma revisão técnica e jurídica do Recibo Digital para garantir que o serviço esteja alinhado com os requisitos legais aplicáveis em Angola.</p>
        <p>Por esse motivo, a geração de novos documentos encontra-se temporariamente indisponível.</p>
        <p>Esta pausa é preventiva e faz parte do nosso compromisso com a transparência, a segurança e a utilização responsável da plataforma.</p>
        <p>Pretendemos retomar o serviço após a conclusão desta avaliação.</p>
        <p>Agradecemos a compreensão.</p>
      </main>
      <footer><b>Recibo Digital</b><span>Uma ferramenta da Bug Shop Apps.</span></footer>
    </div>
  );
}
