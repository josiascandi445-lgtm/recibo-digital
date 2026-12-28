import { getFontEmbedCSS, toBlob, toCanvas } from 'html-to-image';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

export type Format = 'pdf' | 'png' | 'jpg';
const SCALE = 2.5; // ≈ 240 ppp em A4

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

const canvasBlob = (c: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('Não foi possível criar a imagem.'))), type, q));

export function fileName(number: string) {
  const clean = number.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '');
  return `recibo-${clean || 'sem-numero'}`;
}

/** Fotografa exactamente os mesmos nós que aparecem na pré-visualização. */
export async function exportPages(nodes: HTMLElement[], format: Format, name: string, onProgress: (msg: string) => void) {
  if (!nodes.length) throw new Error('Não há páginas para exportar.');
  await document.fonts.ready;
  const fontEmbedCSS = await getFontEmbedCSS(nodes[0]);
  const webkit = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent);
  const images: Blob[] = [];
  for (let i = 0; i < nodes.length; i++) {
    onProgress(`A gerar página ${i + 1} de ${nodes.length}…`);
    const node = nodes[i];
    const opts = { pixelRatio: SCALE, width: node.offsetWidth, height: node.offsetHeight, fontEmbedCSS };
    // O Safari pode omitir imagens na primeira passagem.
    if (webkit) await toBlob(node, { ...opts, pixelRatio: 1 });
    const canvas = await toCanvas(node, opts);
    images.push(await canvasBlob(canvas, format === 'png' ? 'image/png' : 'image/jpeg', 0.95));
    canvas.width = canvas.height = 0; // liberta memória em telemóveis
  }

  onProgress('A preparar o ficheiro…');
  if (format === 'pdf') {
    const pdf = await PDFDocument.create();
    pdf.setTitle(name); pdf.setCreator('Recibo Digital — Bug Shop Apps');
    for (let i = 0; i < images.length; i++) {
      const img = await pdf.embedJpg(await images[i].arrayBuffer());
      const w = nodes[i].offsetWidth * 0.75, h = nodes[i].offsetHeight * 0.75; // px CSS → pontos
      pdf.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
    }
    download(new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' }), `${name}.pdf`);
  } else if (images.length === 1) {
    download(images[0], `${name}.${format}`);
  } else {
    const zip = new JSZip();
    images.forEach((b, i) => zip.file(`${name}-pagina-${i + 1}.${format}`, b));
    download(await zip.generateAsync({ type: 'blob' }), `${name}-${format}.zip`);
  }
}
