export const DEFAULTS = Object.freeze({
  format: 'png', // 'png' | 'jpg'
  quality: 92, // JPG only, 1-100
  background: '#ffffff', // JPG only: replaces transparency
  keepOriginal: false, // leave images that are not WEBP/AVIF untouched
});

export function normalize(raw = {}) {
  const quality = Math.round(Number(raw.quality));
  return {
    format: raw.format === 'jpg' ? 'jpg' : 'png',
    quality: quality >= 1 && quality <= 100 ? quality : DEFAULTS.quality,
    background: /^#[0-9a-f]{6}$/i.test(raw.background) ? raw.background : DEFAULTS.background,
    keepOriginal: raw.keepOriginal === true,
  };
}

export async function loadSettings() {
  return normalize(await chrome.storage.sync.get(DEFAULTS));
}

export async function saveSettings(settings) {
  await chrome.storage.sync.set(normalize(settings));
}
