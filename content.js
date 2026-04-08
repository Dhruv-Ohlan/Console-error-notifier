// Content script for Console Error Notifier
// Injects error detection script into webpage and communicates with background

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectErrorDetector);
} else {
  injectErrorDetector();
}

function injectErrorDetector() {
  // Create script element to load our error detection code
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('inject.js');
  script.onload = function() {
    // Remove the script element after loading to keep DOM clean
    this.remove();
  };
  (document.head || document.documentElement).appendChild(script);
}

// Listen for messages from the injected script
window.addEventListener('message', (event) => {
  // Only accept messages from ourselves (for security)
  if (event.source !== window) return;

  if (event.data && event.data.type === 'CONSOLE_ERROR_FROM_PAGE') {
    // Forward error to background service worker
    chrome.runtime.sendMessage({
      type: 'CONSOLE_ERROR',
      data: event.data.error
    });
  }
});