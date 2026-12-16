import { prepareImage } from './lib/prepare.js';
import { loadSettings } from './lib/settings.js';

const MENU_ID = 'download-no-webp';
const PENDING = 'pending:'; // storage.session prefix: download id -> blob URL
const hasOffscreen = Boolean(chrome.offscreen); // Chromium; Firefox's background has a DOM

let activeJobs = 0;

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({ id: MENU_ID, title: 'Download no WEBP', contexts: ['image'] });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === MENU_ID && info.srcUrl) downloadImage(info, tab);
});

chrome.downloads.onChanged.addListener(({ id, state }) => {
  if (state && state.current !== 'in_progress') releaseDownload(id);
});

async function downloadImage(info, tab) {
  activeJobs++;
  // The browser may suspend an idle background while a slow image or a
  // "Save as" dialog is open; any API call resets that timer.
  const keepAlive = setInterval(() => chrome.runtime.getPlatformInfo(), 20_000);
  try {
    clearError();
    const settings = await loadSettings();
    const { blobUrl, filename } = await getImage(info, tab, settings);
    await startDownload(blobUrl, filename);
  } catch (error) {
    if (!/cancell?ed/i.test(error.message)) showError(error);
  } finally {
    clearInterval(keepAlive);
    activeJobs--;
    await closeOffscreenIfIdle();
  }
}

async function getImage(info, tab, settings) {
  const job = { srcUrl: info.srcUrl, fetchUrl: info.srcUrl, settings };
  try {
    return await prepare(job);
  } catch (error) {
    // The page itself can read its own blob: URLs, and sends the Referer that
    // anti-hotlinking servers demand.
    const fetchUrl = await fetchFromPage(info, tab);
    if (!fetchUrl) throw error;
    return prepare({ ...job, fetchUrl });
  }
}

async function fetchFromPage(info, tab) {
  if (!(tab?.id >= 0)) return null;
  try {
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [info.frameId ?? 0] },
      func: readAsDataUrl,
      args: [info.srcUrl],
    });
    return injection?.result ?? null;
  } catch {
    return null; // protected page, or the tab is gone
  }
}

// Runs inside the web page, so it must be self-contained.
async function readAsDataUrl(url) {
  // Servers answering "Access-Control-Allow-Origin: *" reject credentialed requests.
  for (const credentials of ['include', 'same-origin']) {
    try {
      const response = await fetch(url, { credentials });
      if (!response.ok) continue;
      const blob = await response.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    } catch {
      // try the next mode
    }
  }
  return null;
}

async function startDownload(blobUrl, filename) {
  let id;
  try {
    id = await chrome.downloads.download({ url: blobUrl, filename });
  } catch (error) {
    await revoke(blobUrl);
    throw error;
  }
  await chrome.storage.session.set({ [PENDING + id]: blobUrl });
  // It may have finished before it was recorded, in which case onChanged missed it.
  const [item] = await chrome.downloads.search({ id });
  if (item?.state !== 'in_progress') await releaseDownload(id);
}

async function releaseDownload(id) {
  const key = PENDING + id;
  const { [key]: blobUrl } = await chrome.storage.session.get(key);
  if (!blobUrl) return; // not ours
  await chrome.storage.session.remove(key);
  await revoke(blobUrl);
  await closeOffscreenIfIdle();
}

// --- Chromium / Firefox differences -------------------------------------

async function prepare(job) {
  if (!hasOffscreen) return prepareImage(job);
  await ensureOffscreen();
  const { result, error } = await chrome.runtime.sendMessage({ target: 'offscreen', type: 'prepare', job });
  if (error) throw new Error(error);
  return result;
}

async function revoke(blobUrl) {
  if (!hasOffscreen) {
    URL.revokeObjectURL(blobUrl);
    return;
  }
  await queueOffscreen(async () => {
    if (await offscreenExists()) {
      await chrome.runtime.sendMessage({ target: 'offscreen', type: 'revoke', blobUrl });
    }
  });
}

// Queued: only one offscreen document may exist, and it must not be closed
// under a job that has just started.
let offscreenQueue = Promise.resolve();
function queueOffscreen(task) {
  const run = offscreenQueue.then(task);
  offscreenQueue = run.catch(() => {});
  return run;
}

async function offscreenExists() {
  const contexts = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
  return contexts.length > 0;
}

function ensureOffscreen() {
  return queueOffscreen(async () => {
    if (await offscreenExists()) return;
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['BLOBS'],
      justification: 'Convert the image and create the blob URL to download.',
    });
  });
}

async function closeOffscreenIfIdle() {
  if (!hasOffscreen) return;
  await queueOffscreen(async () => {
    const stored = await chrome.storage.session.get(null);
    const pending = Object.keys(stored).some((key) => key.startsWith(PENDING));
    if (!pending && (await offscreenExists()) && activeJobs === 0) {
      await chrome.offscreen.closeDocument();
    }
  });
}

// --- Error feedback on the toolbar icon ---------------------------------

function showError(error) {
  console.warn('NoMoreWEBP:', error);
  chrome.action.setBadgeBackgroundColor({ color: '#c62828' });
  chrome.action.setBadgeText({ text: '!' });
  chrome.action.setTitle({ title: chrome.i18n.getMessage('downloadFailed', error.message) });
}

function clearError() {
  chrome.action.setBadgeText({ text: '' });
  chrome.action.setTitle({ title: 'NoMoreWEBP' });
}
