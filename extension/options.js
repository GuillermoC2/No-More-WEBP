import { loadSettings, saveSettings } from './lib/settings.js';

const form = document.getElementById('form');
const status = document.getElementById('status');
const t = (key) => chrome.i18n.getMessage(key);

// The same page is the toolbar popup and the browser's full-size options page.
document.documentElement.classList.toggle('popup', location.search === '?popup');
document.documentElement.lang = chrome.i18n.getUILanguage();
for (const element of document.querySelectorAll('[data-i18n]')) {
  element.textContent = t(element.dataset.i18n);
}

function render() {
  const format = form.elements.format.value;
  document.getElementById('sample-ext').textContent = format;
  document.getElementById('jpg-options').hidden = format !== 'jpg';
  document.getElementById('quality-value').textContent = `${form.elements.quality.value} %`;
}

let statusTimer;
function showStatus(text, isError = false) {
  clearTimeout(statusTimer);
  status.textContent = text;
  status.classList.toggle('error', isError);
  if (!isError) statusTimer = setTimeout(() => (status.textContent = ''), 1500);
}

const { format, quality, background, keepOriginal } = await loadSettings();
form.elements.format.value = format;
form.elements.quality.value = quality;
form.elements.background.value = background;
form.elements.keepOriginal.checked = keepOriginal;
render();

// Opening this page acknowledges the last failed download, flagged with a "!" badge.
if (await chrome.action.getBadgeText({})) {
  showStatus(await chrome.action.getTitle({}), true);
  chrome.action.setBadgeText({ text: '' });
  chrome.action.setTitle({ title: 'NoMoreWEBP' });
}

form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('input', render);
// "change" fires once when a slider is released, staying within storage.sync's write quota.
form.addEventListener('change', async () => {
  try {
    await saveSettings({
      format: form.elements.format.value,
      quality: form.elements.quality.value,
      background: form.elements.background.value,
      keepOriginal: form.elements.keepOriginal.checked,
    });
    showStatus(t('saved'));
  } catch {
    showStatus(t('saveFailed'), true);
  }
});
