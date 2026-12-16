// Servers often mislabel images (a ".jpg" that is really WEBP), so the type is
// read from the bytes and never from the URL or the Content-Type header.

export const MIME = {
  png: 'image/png',
  jpg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  bmp: 'image/bmp',
  ico: 'image/x-icon',
  svg: 'image/svg+xml',
};

const ascii = (bytes, start, end) => String.fromCharCode(...bytes.subarray(start, end));

/** @param {Uint8Array} bytes @returns {keyof MIME | null} */
export function detectType(bytes) {
  if (ascii(bytes, 0, 8) === '\x89PNG\r\n\x1a\n') return 'png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (/^GIF8[79]a$/.test(ascii(bytes, 0, 6))) return 'gif';
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') return 'webp';
  if (ascii(bytes, 4, 8) === 'ftyp' && isAvif(bytes)) return 'avif';
  if (ascii(bytes, 0, 2) === 'BM') return 'bmp';
  if (ascii(bytes, 0, 4) === '\0\0\x01\0') return 'ico';
  if (isSvg(bytes)) return 'svg';
  return null;
}

// The major brand may be generic ("mif1"), with "avif" only among the compatible ones.
function isAvif(bytes) {
  const boxSize = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0);
  const brands = ascii(bytes, 8, Math.min(boxSize, 256, bytes.length));
  return brands.includes('avif') || brands.includes('avis');
}

// <svg must be the root element: an HTML error page with an inline icon is not an SVG.
function isSvg(bytes) {
  let text = new TextDecoder().decode(bytes.subarray(0, 8192)).trimStart();
  const prologue = /^(<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE\s+svg[^[>]*(\[[\s\S]*?\])?\s*>)\s*/i;
  while (prologue.test(text)) text = text.replace(prologue, '');
  return /^<(\w+:)?svg[\s>]/i.test(text);
}
