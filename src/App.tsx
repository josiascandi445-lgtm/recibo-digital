import { Component, useEffect, useState, type ReactNode } from 'react';
import { LuWifi, LuWifiOff, LuX } from 'react-icons/lu';
import logo from './assets/logo.png';
import { Editor } from './components/Editor';
import { Landing } from './components/Landing';
import { Paused } from './components/Paused';
import { paused } from './pause.json';

function Connection() {
  const [online, setOnline] = useState(navigator.onLine);
  const [back, setBack] = useState(false);
  useEffect(() => {
    let timer = 0;
    const off = () => { setOnline(false); setBack(false); };
    const on = () => { setOnline(true); setBack(true); timer = window.setTimeout(() => setBack(false), 4000); };
    window.addEventListener('offline', off); window.addEventListener('online', on);
    return () => { clearTimeout(timer); window.removeEventListener('offline', off); window.removeEventListener('online', on); };
  }, []);
  if (online && !back) return <div role="status" />;
  return (
    <div role="status" className={`net ${online ? 'on' : 'off'}`}>
      {online ? <><LuWifi /> Ligação recuperada.</> : <><LuWifiOff /> Sem ligação à Internet. Pode continuar a criar e descarregar recibos.</>}
    </div>
  );
}

function ErrorToast() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(true);
    window.addEventListener('error', on); window.addEventListener('unhandledrejection', on);
    return () => { window.removeEventListener('error', on); window.removeEventListener('unhandledrejection', on); };
  }, []);
  if (!show) return null;
  return <div className="toast" role="alert">Ocorreu um erro inesperado. Se algo parecer bloqueado, recarregue a página.
    <button type="button" className="icon-btn" aria-label="Fechar aviso" onClick={() => setShow(false)}><LuX /></button></div>;
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="crash" role="alert">
        <h1>Algo correu mal</h1>
        <p>Recarregue a página para continuar. Se o problema persistir, apague o rascunho guardado.</p>
        <button className="btn primary" onClick={() => location.reload()}>Recarregar</button>
        <button className="link danger" onClick={() => { try { localStorage.removeItem('recibo-digital:rascunho'); } catch { /* */ } location.reload(); }}>Apagar rascunho e recarregar</button>
      </div>
    );
  }
}

// Interruptor da pausa: src/pause.json. Em pausa, todas as rotas mostram a mesma página.
export function App() {
  return paused ? <Boundary><Paused /></Boundary> : <ActiveApp />;
}

function ActiveApp() {
  const [route, setRoute] = useState(location.hash);
  useEffect(() => {
    const on = () => { setRoute(location.hash); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const editing = route === '#/editor';
  return (
    <Boundary>
      <div className={editing ? 'app editing' : 'app'}>
        <header className="site-head">
          <a href="#/" className="brand"><img src={logo} alt="" width={34} height={32} /><span>Recibo Digital</span></a>
          {!editing && <a className="btn primary" href="#/editor">Criar recibo</a>}
          {editing && <span className="by">Bug Shop Apps</span>}
        </header>
        <Connection />
        {editing ? <Editor /> : <Landing />}
        <ErrorToast />
      </div>
    </Boundary>
  );
}
