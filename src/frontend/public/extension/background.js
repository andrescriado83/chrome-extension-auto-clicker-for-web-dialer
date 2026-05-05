// Background service worker — minimal
// Initializes default storage state on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['autoClickerEnabled'], (result) => {
    if (result.autoClickerEnabled === undefined) {
      chrome.storage.local.set({ autoClickerEnabled: true });
      console.log('[AutoAnswer] Initialized: enabled by default');
    }
  });
});
