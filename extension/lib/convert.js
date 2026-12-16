import { MIME } from './image-type.js';

// Needs a DOM: <img> decodes everything the browser can display, SVG included,
// which createImageBitmap() in a worker does not.

/** Converts an image to PNG or JPG. Animations keep a single frame. */
export async function convertImage(bytes, type, { format, quality, background }) {
  const source = type === 'svg' ? withExplicitSize(bytes) : bytes;
  const url = URL.createObjectURL(new Blob([source], { type: MIME[type] }));
  try {
    const img = new Image();
    // Not img.decode(): it never settles in Chromium's offscreen documents.
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('The image could not be decoded'));
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (format === 'jpg') {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, MIME[format], quality / 100);
    });
    // toBlob yields null when the image exceeds the browser's canvas limits.
    if (!blob) throw new Error('Canvas export failed');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// An SVG without width/height has no natural size (Firefox refuses to draw it),
// so take the size from its viewBox.
function withExplicitSize(bytes) {
  const doc = new DOMParser().parseFromString(new TextDecoder().decode(bytes), MIME.svg);
  const svg = doc.documentElement;
  const isAbsolute = (name) => /^\s*[\d.]+\s*(px|pt|pc|cm|mm|in|em|ex)?\s*$/.test(svg.getAttribute(name) ?? '');
  if (svg.localName !== 'svg' || (isAbsolute('width') && isAbsolute('height'))) return bytes;

  const [, , width, height] = (svg.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number);
  svg.setAttribute('width', width > 0 ? width : 1024);
  svg.setAttribute('height', height > 0 ? height : 1024);
  return new XMLSerializer().serializeToString(doc);
}
