// Alternativa ao Vite (usada nos testes). Gera a mesma aplicação em dist/.
import { build } from 'esbuild';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
await build({
  entryPoints: ['src/main.tsx'], bundle: true, minify: true, format: 'esm', target: ['es2020', 'safari15'],
  outdir: 'dist/assets', entryNames: '[name]-[hash]', assetNames: '[name]-[hash]', jsx: 'automatic',
  loader: { '.png': 'file', '.woff': 'file' }, publicPath: './',
  define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'linked', metafile: true,
}).then((r) => {
  // caminhos relativos: o CSS está em assets/, o JS resolve a partir da raiz
  const outs = Object.keys(r.metafile.outputs);
  const js = outs.find((o) => o.endsWith('.js')), css = outs.find((o) => o.endsWith('.css'));
  writeFileSync(js, readFileSync(js, 'utf8').replace(/"\.\/(logo-[A-Z0-9]+\.png)"/g, '"./assets/$1"'));
  cpSync('public', 'dist', { recursive: true });
  const html = readFileSync('index.html', 'utf8')
    .replace('<script type="module" src="/src/main.tsx"></script>', `<script type="module" src="./${js.slice(5)}"></script>`)
    .replace('</head>', `  <link rel="stylesheet" href="./${css.slice(5)}" />\n</head>`);
  writeFileSync('dist/index.html', html);
});
await import('./sw.mjs');
