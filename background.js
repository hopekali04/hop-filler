
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'GET_FORM_COUNT') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'GET_FORM_COUNT' }, (response) => {
        if (chrome.runtime.lastError) {
          console.log(chrome.runtime.lastError.message);
          sendResponse({ count: 0 });
        } else {
          sendResponse(response);
        }
      });
    });
    return true; // Indicates that the response is sent asynchronously
  } else if (request.action === 'FILL_FORMS_FROM_POPUP' || request.action === 'CLEAR_FORMS_FROM_POPUP') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, request);
    });
  }
});
