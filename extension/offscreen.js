// Chromium only: gives the service worker the DOM and blob URLs it lacks.
import { prepareImage } from './lib/prepare.js';

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.target !== 'offscreen') return;

  if (message.type === 'revoke') {
    URL.revokeObjectURL(message.blobUrl);
    sendResponse({});
    return;
  }

  prepareImage(message.job).then(
    (result) => sendResponse({ result }),
    (error) => sendResponse({ error: error.message }),
  );
  return true; // keeps the channel open for the async response
});
