// Gera recibo-digital.html: a aplicação inteira num só ficheiro, para experimentar sem servidor.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const r = await build({
  entryPoints: ['src/main.tsx'], bundle: true, minify: true, format: 'iife', target: ['es2020', 'safari15'],
  outdir: 'out', write: false, jsx: 'automatic', loader: { '.png': 'dataurl', '.woff': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'none',
});
const out = (ext) => r.outputFiles.find((f) => f.path.endsWith(ext)).text;
const icon = 'data:image/png;base64,' + readFileSync('public/icons/icon-32.png').toString('base64');
const html = readFileSync('index.html', 'utf8')
  .replace('<script type="module" src="/src/main.tsx"></script>', () => '')
  .replace(/\s*<link rel="(apple-touch-icon|manifest)"[^>]*>/g, '')
  .replace('./icons/icon-32.png', () => icon)
  .replace('</head>', () => `<style>${out('.css')}</style>\n</head>`)
  .replace('</body>', () => `<script>${out('.js').replace(/<\/script/gi, '<\\/script')}</script>\n</body>`);
writeFileSync('recibo-digital.html', html);
