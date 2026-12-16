import { convertImage } from './convert.js';
import { buildFilename } from './filename.js';
import { detectType, MIME } from './image-type.js';

/**
 * Fetches an image and returns a blob URL ready to be downloaded.
 * `fetchUrl` is where the bytes are; `srcUrl` is the original address, used for the name.
 */
export async function prepareImage({ fetchUrl, srcUrl, settings }) {
  const response = await fetch(fetchUrl, { credentials: 'include' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const bytes = new Uint8Array(await response.arrayBuffer());
  const type = detectType(bytes);
  if (!type) throw new Error('Not an image');

  const keep = settings.keepOriginal && type !== 'webp' && type !== 'avif';
  const blob = keep
    ? new Blob([bytes], { type: MIME[type] })
    : await convertImage(bytes, type, settings);

  return {
    blobUrl: URL.createObjectURL(blob),
    filename: buildFilename({
      url: srcUrl,
      contentDisposition: response.headers.get('content-disposition'),
      ext: keep ? type : settings.format,
    }),
  };
}
