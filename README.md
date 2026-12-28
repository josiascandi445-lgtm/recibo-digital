# Recibo Digital — Bug Shop Apps

Gerador gratuito de recibos comerciais. Corre inteiramente no navegador: sem contas, backend ou base de dados.

## Executar localmente
Requer Node.js 20 ou superior.

    npm install
    npm run dev                # desenvolvimento (Vite)

Alternativa sem Vite (foi a usada nos testes):

    npm run build:esbuild
    npx serve dist

## Produção

    npm run build              # Vite + service worker → dist/

Publique a pasta `dist/` em qualquer alojamento estático **com HTTPS** (necessário para o modo offline).
`npm run build:single` gera `recibo-digital.html`, um único ficheiro para experimentar.

## Arquitetura
    src/templates/   20 modelos (index.tsx), peças comuns (parts.tsx) e estilos
    src/components/  página inicial, editor, seletor de cores, documento e paginação
    src/lib/         cálculos, moedas, cores, paginação, exportação, rascunho, logótipo
    scripts/         service worker, build alternativo e ficheiro único
    design/          logótipo original (intacto)

- O documento é HTML/CSS em tamanho real (A4 = 794×1123 px). A pré-visualização é o próprio documento reduzido,
  e a exportação fotografa esses mesmos elementos.
- A paginação mede cada linha e bloco numa cópia invisível e distribui-os sem os cortar.
- Valores calculados em cêntimos inteiros.

## Bibliotecas
React, react-dom, html-to-image (imagem), pdf-lib (PDF), jszip (várias páginas em PNG/JPG),
react-icons (apenas ícones Lucide, licença ISC). Seletor de cores próprio.
Tipos de letra locais com licença SIL OFL: Inter, DM Sans, Crimson Text, Anonymous Pro.

## Privacidade
Os recibos não são enviados para lado nenhum. O rascunho (incluindo o logótipo) fica no `localStorage`
do navegador, pode ser desligado e apagado no editor.

## Limitações
- O PDF contém imagens (≈240 ppp): o texto não é selecionável nem pesquisável.
- PNG/JPG com várias páginas são descarregados num ZIP.
- Guarda-se um só rascunho; não há histórico de recibos.
- Sem cálculo de impostos.
- Máximo por item: quantidade 99 999 e preço 999 999 999,99.
- Logótipo da empresa: PNG, JPG ou WEBP até 2 MB (SVG não é aceite).
- O logótipo da marca é um PNG de 292×273 px; o ícone de 512 px é ampliado. Exporte um SVG do Adobe XD para o melhorar.
- Modelos Talão (420×1000) e Compacto (A5) não usam A4.
