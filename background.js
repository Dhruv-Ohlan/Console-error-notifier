// Background service worker for Console Error Notifier
// Manages error storage and communication between content script and popup

// In-memory storage for recent errors (limited to 50)
let recentErrors = [];
const MAX_ERRORS = 50;

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CONSOLE_ERROR') {
    // Add error to recent errors list
    const errorData = {
      ...message.data,
      timestamp: Date.now(),
      url: sender.tab ? sender.tab.url : 'unknown'
    };

    // Add to beginning of array (most recent first)
    recentErrors.unshift(errorData);

    // Keep only the most recent errors
    if (recentErrors.length > MAX_ERRORS) {
      recentErrors = recentErrors.slice(0, MAX_ERRORS);
    }

    // Notify popup if it's open
    chrome.runtime.sendMessage({ type: 'ERROR_UPDATE', errors: recentErrors });

    // Show notification
    showNotification(errorData);

    sendResponse({ success: true });
  }

  if (message.type === 'GET_ERRORS') {
    sendResponse({ errors: recentErrors });
  }

  if (message.type === 'CLEAR_ERRORS') {
    recentErrors = [];
    chrome.runtime.sendMessage({ type: 'ERROR_UPDATE', errors: [] });
    sendResponse({ success: true });
  }

  // Return true to indicate we'll respond asynchronously (needed for sendResponse)
  return true;
});

// Show browser notification for new errors
function showNotification(errorData) {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon48.png',
    title: 'Console Error Detected',
    message: `${errorData.level.toUpperCase()}: ${errorData.message.substring(0, 100)}${errorData.message.length > 100 ? '...' : ''}`,
    priority: 2
  });
}

// Listen for popup to open and send current errors
chrome.action.onClicked.addListener((tab) => {
  chrome.runtime.sendMessage({ type: 'GET_ERRORS_FROM_BACKGROUND' }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('Background communication error:', chrome.lastError);
    }
  });
});