importScripts('shared/actions.js');

const COMMANDS = {
  'fill-forms': 'fill',
  'clear-forms': 'clear'
};

chrome.commands.onCommand.addListener(async (command, tab) => {
  const action = COMMANDS[command];
  if (!action || !tab?.id) return;

  try {
    const count = await runInTab(tab.id, action, await loadSettings());
    await showBadge(tab.id, String(count));
  } catch (error) {
    // Browser pages and the Chrome Web Store do not allow extensions.
    console.warn(`Could not ${action} forms:`, error.message);
    await showBadge(tab.id, '!');
  }
});

// Shortcuts have no popup to report in, so briefly show the result on the icon.
async function showBadge(tabId, text) {
  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: '#111111' });
    await chrome.action.setBadgeTextColor({ tabId, color: '#ffffff' });
    await chrome.action.setBadgeText({ tabId, text });
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await chrome.action.setBadgeText({ tabId, text: '' });
  } catch {
    // The tab was closed in the meantime.
  }
}
