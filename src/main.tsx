import { createRoot } from 'react-dom/client';
import { App } from './App';
import './templates/fonts.css';
import './app.css';
import './templates/templates.css';

createRoot(document.getElementById('root')!).render(<App />);

// Cache local da aplicação, para funcionar sem Internet (só na versão de produção).
if ('serviceWorker' in navigator && document.querySelector('meta[name="rd-production"]')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { /* a app funciona na mesma */ }));
}
