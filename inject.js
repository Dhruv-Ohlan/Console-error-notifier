// Inject.js for Console Error Notifier
// Overrides console methods to capture errors and send them to content script

(function() {
  // Store original console methods
  const originalConsole = {
    error: console.error,
    warn: console.warn,
    info: console.info,
    log: console.log
  };

  // Flag to prevent infinite loops
  let isSendingError = false;

  // Override console.error
  console.error = function(...args) {
    // Call original method first
    originalConsole.error.apply(console, args);

    // Avoid sending errors from our own extension
    if (isSendingError) return;

    try {
      isSendingError = true;

      // Prepare error data
      const errorData = {
        level: 'error',
        message: args.map(arg =>
          typeof arg === 'string' ? arg :
          arg instanceof Error ? arg.message :
          JSON.stringify(arg)
        ).join(' '),
        stack: getStackTrace(),
        timestamp: Date.now()
      };

      // Send to content script via postMessage
      window.postMessage({
        type: 'CONSOLE_ERROR_FROM_PAGE',
        error: errorData
      }, window.location.origin);
    } finally {
      isSendingError = false;
    }
  };

  // Override console.warn
  console.warn = function(...args) {
    // Call original method first
    originalConsole.warn.apply(console, args);

    // Avoid sending errors from our own extension
    if (isSendingError) return;

    try {
      isSendingError = true;

      // Prepare error data
      const errorData = {
        level: 'warn',
        message: args.map(arg =>
          typeof arg === 'string' ? arg :
          arg instanceof Error ? arg.message :
          JSON.stringify(arg)
        ).join(' '),
        stack: getStackTrace(),
        timestamp: Date.now()
      };

      // Send to content script via postMessage
      window.postMessage({
        type: 'CONSOLE_ERROR_FROM_PAGE',
        error: errorData
      }, window.location.origin);
    } finally {
      isSendingError = false;
    }
  };

  // Helper to get stack trace
  function getStackTrace() {
    try {
      throw new Error();
    } catch (e) {
      return e.stack;
    }
  }

  // Also override onerror to catch uncaught errors
  const originalOnError = window.onerror;
  window.onerror = function(message, source, lineno, colno, error) {
    // Call original onerror if it exists
    if (originalOnError) {
      originalOnError.call(this, message, source, lineno, colno, error);
    }

    // Avoid sending errors from our own extension
    if (isSendingError) return false;

    try {
      isSendingError = true;

      // Prepare error data
      const errorData = {
        level: 'error',
        message: message,
        source: source,
        lineno: lineno,
        colno: colno,
        stack: error ? error.stack : undefined,
        timestamp: Date.now()
      };

      // Send to content script via postMessage
      window.postMessage({
        type: 'CONSOLE_ERROR_FROM_PAGE',
        error: errorData
      }, window.location.origin);
    } finally {
      isSendingError = false;
    }

    // Don't prevent default handling
    return false;
  };
})();