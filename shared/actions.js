/**
 * Runs the form filler in a tab. Shared by the popup and the service worker so
 * that buttons and keyboard shortcuts behave identically.
 */
const DEFAULT_SETTINGS = {
  alwaysRandomize: true,
  fillPasswords: true,
  phoneFormat: 'US',
  includeSpecialFields: true
};

// Used when "Always randomize data" is off, so every fill repeats the same values.
const FIXED_SEED = 1;

async function loadSettings() {
  const { settings } = await chrome.storage.sync.get('settings');
  return { ...DEFAULT_SETTINGS, ...settings };
}

/**
 * @param {number} tabId
 * @param {'count' | 'fill' | 'clear'} action
 * @returns {Promise<number>} fields affected, summed over every accessible frame
 * @throws if the browser does not allow extensions on the page
 */
async function runInTab(tabId, action, settings = DEFAULT_SETTINGS) {
  const target = { tabId, allFrames: true };
  // One seed for all frames, so a form split across iframes gets one identity.
  const seed = settings.alwaysRandomize
    ? Math.floor(Math.random() * 2 ** 32)
    : FIXED_SEED;

  await chrome.scripting.executeScript({
    target,
    files: ['utils/dataGenerator.js', 'content.js']
  });
  const results = await chrome.scripting.executeScript({
    target,
    func: (name, options) => globalThis.HopFiller[name](options),
    args: [action, { ...settings, seed }]
  });
  return results.reduce((total, { result }) => total + (result || 0), 0);
}
