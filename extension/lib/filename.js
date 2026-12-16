const IMAGE_EXT = /\.(webp|avif|jpe?g|jfif|png|gif|bmp|svg|ico|tiff?|heic)$/i;
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i;
const MAX_LENGTH = 120;

/** Builds "name.ext", preferring the server's own file name over the URL. */
export function buildFilename({ url, contentDisposition, ext }) {
  const base = clean(fromDisposition(contentDisposition)) || clean(fromUrl(url)) || 'image';
  return `${base}.${ext}`;
}

function fromDisposition(header) {
  if (!header) return '';
  const extended = /filename\*\s*=\s*[\w-]+'[^']*'([^;]+)/i.exec(header);
  if (extended) return decode(extended[1].trim());
  const plain = /filename\s*=\s*(?:"([^"]*)"|([^;]+))/i.exec(header);
  return plain ? (plain[1] ?? plain[2]).trim() : '';
}

function fromUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return '';
  }
  if (!/^(https?|file|ftp):$/.test(parsed.protocol)) return '';
  const name = lastSegment(decode(parsed.pathname));
  if (IMAGE_EXT.test(name)) return name;
  // Image proxies carry the real name in the query: /_next/image?url=%2Fcat.webp&w=640
  for (const value of parsed.searchParams.values()) {
    const candidate = lastSegment(value.split(/[?#]/)[0]);
    if (IMAGE_EXT.test(candidate)) return candidate;
  }
  return name;
}

const lastSegment = (path) => path.split('/').filter(Boolean).pop() ?? '';

function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

function clean(name) {
  // "photo.jpg.webp" -> "photo"
  while (IMAGE_EXT.test(name)) name = name.replace(IMAGE_EXT, '');
  name = name
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/[\\/:*?"<>|~%]/g, '_');
  name = [...name].slice(0, MAX_LENGTH).join('').replace(/^[\s.]+|[\s.]+$/g, '');
  return WINDOWS_RESERVED.test(name) ? `_${name}` : name;
}
