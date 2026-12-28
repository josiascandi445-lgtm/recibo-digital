const TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 2 * 1024 * 1024;

/** Valida o ficheiro e devolve uma cópia reduzida (máx. 600 px), sem deformar e mantendo a transparência. */
export async function readLogo(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error('Formato não suportado. Use PNG, JPG ou WEBP.');
  if (file.size > MAX_BYTES) throw new Error(`A imagem tem ${(file.size / 1048576).toFixed(1).replace('.', ',')} MB. O máximo é 2 MB.`);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => { throw new Error('O ficheiro não é uma imagem válida.'); });
    const scale = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
}
