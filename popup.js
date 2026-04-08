// Popup JavaScript for Console Error Notifier
// Handles UI updates and user interactions

document.addEventListener('DOMContentLoaded', () => {
  const errorCountElement = document.getElementById('errorCount');
  const errorsListElement = document.getElementById('errorsList');
  const clearErrorsButton = document.getElementById('clearErrors');
  const emptyStateElement = errorsListElement.querySelector('.empty-state');

  // Load errors from background when popup opens
  function loadErrors() {
    chrome.runtime.sendMessage({ type: 'GET_ERRORS' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Failed to get errors:', chrome.runtime.lastError);
        return;
      }

      updateErrorsDisplay(response.errors || []);
    });
  }

  // Update the errors display
  function updateErrorsDisplay(errors) {
    // Update error count
    errorCountElement.textContent = `${errors.length} error${errors.length !== 1 ? 's' : ''} detected`;

    // Clear existing error items (keep empty state)
    const existingItems = errorsListElement.querySelectorAll('.error-item');
    existingItems.forEach(item => item.remove());

    // Show/hide empty state
    if (errors.length === 0) {
      emptyStateElement.style.display = 'block';
    } else {
      emptyStateElement.style.display = 'none';
    }

    // Add error items
    errors.forEach(error => {
      const errorItem = createErrorElement(error);
      errorsListElement.insertBefore(errorItem, emptyStateElement);
    });
  }

  // Create an error element for display
  function createErrorElement(error) {
    const div = document.createElement('div');
    div.className = `error-item error-${error.level}`;

    const time = new Error(error.timestamp).toLocaleTimeString();

    div.innerHTML = `
      <div class="error-header">
        <span class="error-level">${error.level.toUpperCase()}</span>
        <span class="error-time">${time}</span>
      </div>
      <div class="error-message">${escapeHtml(error.message)}</div>
      ${error.stack ? `<div class="error-stack">${escapeHtml(error.stack.split('\n')[0])}</div>` : ''}
      ${error.url ? `<div class="error-url">${escapeHtml(error.url)}</div>` : ''}
    `;

    return div;
  }

  // Escape HTML to prevent XSS
  function escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };

    return text.replace(/[&<>"']/g, m => map[m]);
  }

  // Clear errors button handler
  clearErrorsButton.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'CLEAR_ERRORS' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Failed to clear errors:', chrome.runtime.lastError);
        return;
      }

      updateErrorsDisplay([]);
    });
  });

  // Listen for error updates from background
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'ERROR_UPDATE') {
      updateErrorsDisplay(message.errors || []);
    }
  });

  // Initial load
  loadErrors();
});