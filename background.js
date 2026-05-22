import { animationFrames } from './animation_frames.js';

const INTERNAL_PREFIXES = [
  'chrome://', 'chrome-extension://', 'edge://', 'devtools://',
  'about:', 'file://', 'chrome-search://'
];

function isInternal(url) {
  return INTERNAL_PREFIXES.some(p => url.startsWith(p));
}

function getOrigin(url) {
  try {
    const u = new URL(url);
    if (!u.hostname || !u.protocol.startsWith('http')) return null;
    return u.origin;
  } catch {
    return null;
  }
}

let isAnimating = false;

const defaultIconPath = {
  '16': 'icon16.png',
  '48': 'icon48.png',
  '128': 'icon128.png',
};

async function playAnimation(shouldStop) {
  const delay = 60;
  while (!shouldStop()) {
    for (let i = 0; i < animationFrames.length; i++) {
      if (shouldStop()) break;
      chrome.action.setIcon({ path: { '16': animationFrames[i] } });
      await new Promise(r => setTimeout(r, delay));
    }
  }
}

chrome.action.onClicked.addListener(async (tab) => {
  if (isAnimating) return;
  if (!tab || isInternal(tab.url)) return;

  const origin = getOrigin(tab.url);
  if (!origin) return;

  isAnimating = true;
  const tabId = tab.id;
  let clearDone = false;
  const shouldStop = () => clearDone;

  // Run animation (loops until clear finishes) and clear data in parallel
  await Promise.all([
    playAnimation(shouldStop),
    (async () => {
      try {
        await chrome.browsingData.remove(
          { origins: [origin] },
          {
            cache: true,
            cacheStorage: true,
            cookies: true,
            fileSystems: true,
            indexedDB: true,
            localStorage: true,
            serviceWorkers: true,
          }
        );
        chrome.tabs.reload(tabId, { bypassCache: true });
      } catch (e) {
        console.error('Clear failed:', e);
      } finally {
        clearDone = true;
      }
    })(),
  ]);

  isAnimating = false;
  chrome.action.setIcon({ path: defaultIconPath });
});
