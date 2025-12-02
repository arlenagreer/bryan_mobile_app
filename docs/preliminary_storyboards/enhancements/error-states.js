/**
 * Error States & Empty States JavaScript Utilities
 * Contractor Match Mobile App
 *
 * Provides JavaScript utilities for displaying and managing error states,
 * empty states, form validation, network errors, and error recovery.
 *
 * Dependencies: animations.js (for toast notifications and screen reader announcements)
 */

// ============================================================================
// Error State Management
// ============================================================================

/**
 * Display a full-page error screen
 * @param {Object} options - Error display options
 * @param {string} options.icon - Error icon (emoji or HTML)
 * @param {string} options.title - Error title
 * @param {string} options.message - Error message
 * @param {string} options.actionText - Action button text (optional)
 * @param {Function} options.onAction - Action button callback (optional)
 * @returns {HTMLElement} The error page element
 */
function showErrorPage({ icon = '⚠️', title, message, actionText, onAction }) {
  const errorPage = document.createElement('div');
  errorPage.className = 'error-page';
  errorPage.setAttribute('role', 'alert');
  errorPage.setAttribute('aria-live', 'assertive');

  errorPage.innerHTML = `
    <div class="error-page-icon" aria-hidden="true">${icon}</div>
    <h1 class="error-page-title">${title}</h1>
    <p class="error-page-message">${message}</p>
    ${actionText ? `<button class="primary-btn ripple-container">${actionText}</button>` : ''}
  `;

  if (actionText && onAction) {
    const actionBtn = errorPage.querySelector('button');
    actionBtn.addEventListener('click', onAction);
  }

  // Replace page content
  document.body.innerHTML = '';
  document.body.appendChild(errorPage);

  // Announce to screen readers
  if (typeof announceToScreenReader === 'function') {
    announceToScreenReader(`Error: ${title}. ${message}`, 'assertive');
  }

  return errorPage;
}

/**
 * Display an error banner at top of page
 * @param {Object} options - Banner options
 * @param {string} options.type - Banner type: 'error', 'warning', 'info'
 * @param {string} options.title - Banner title
 * @param {string} options.message - Banner message
 * @param {boolean} options.dismissible - Whether banner can be dismissed
 * @param {number} options.duration - Auto-dismiss duration in ms (0 = no auto-dismiss)
 * @returns {HTMLElement} The banner element
 */
function showErrorBanner({ type = 'error', title, message, dismissible = true, duration = 0 }) {
  const banner = document.createElement('div');
  banner.className = `error-banner ${type}-banner`;
  banner.setAttribute('role', 'alert');
  banner.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');

  const icons = {
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  banner.innerHTML = `
    <span class="error-banner-icon" aria-hidden="true">${icons[type]}</span>
    <div class="error-banner-content">
      ${title ? `<div class="error-banner-title">${title}</div>` : ''}
      ${message ? `<div class="error-banner-message">${message}</div>` : ''}
    </div>
    ${dismissible ? '<button class="error-banner-close" aria-label="Dismiss">×</button>' : ''}
  `;

  // Insert at top of main content or body
  const mainContent = document.querySelector('main') || document.body;
  mainContent.insertBefore(banner, mainContent.firstChild);

  const closeBanner = () => {
    banner.classList.add('removing');
    setTimeout(() => banner.remove(), 200);
  };

  if (dismissible) {
    const closeBtn = banner.querySelector('.error-banner-close');
    closeBtn.addEventListener('click', closeBanner);
  }

  if (duration > 0) {
    setTimeout(closeBanner, duration);
  }

  // Announce to screen readers
  if (typeof announceToScreenReader === 'function') {
    announceToScreenReader(`${title ? title + ': ' : ''}${message}`, type === 'error' ? 'assertive' : 'polite');
  }

  return banner;
}

/**
 * Remove all error banners from the page
 */
function clearErrorBanners() {
  const banners = document.querySelectorAll('.error-banner');
  banners.forEach(banner => {
    banner.classList.add('removing');
    setTimeout(() => banner.remove(), 200);
  });
}

// ============================================================================
// Form Validation
// ============================================================================

/**
 * Show validation error on a form field
 * @param {HTMLElement} input - The input element
 * @param {string} message - Error message
 */
function showFieldError(input, message) {
  // Remove existing error
  clearFieldError(input);

  // Add error class to input
  input.classList.add('input-error');
  input.setAttribute('aria-invalid', 'true');

  // Create error message element
  const errorId = `${input.id || 'field'}-error`;
  const errorEl = document.createElement('div');
  errorEl.className = 'field-error';
  errorEl.id = errorId;
  errorEl.setAttribute('role', 'alert');
  errorEl.innerHTML = `
    <span aria-hidden="true">⚠️</span>
    <span>${message}</span>
  `;

  // Insert after input or its parent wrapper
  const wrapper = input.closest('.form-field') || input.parentElement;
  wrapper.appendChild(errorEl);

  // Link input to error message
  input.setAttribute('aria-describedby', errorId);

  // Announce to screen readers
  if (typeof announceToScreenReader === 'function') {
    announceToScreenReader(`Error: ${message}`, 'assertive');
  }
}

/**
 * Clear validation error from a form field
 * @param {HTMLElement} input - The input element
 */
function clearFieldError(input) {
  input.classList.remove('input-error');
  input.removeAttribute('aria-invalid');
  input.removeAttribute('aria-describedby');

  const wrapper = input.closest('.form-field') || input.parentElement;
  const existingError = wrapper.querySelector('.field-error');
  if (existingError) {
    existingError.remove();
  }
}

/**
 * Validate a form and show all errors
 * @param {HTMLFormElement} form - The form to validate
 * @param {Object} validationRules - Validation rules object
 * @returns {boolean} Whether form is valid
 *
 * Example validationRules:
 * {
 *   email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Valid email required' },
 *   phone: { required: true, minLength: 10, message: 'Phone number must be at least 10 digits' }
 * }
 */
function validateForm(form, validationRules) {
  let isValid = true;
  const firstErrorField = null;

  // Clear all existing errors
  const inputs = form.querySelectorAll('input, textarea, select');
  inputs.forEach(input => clearFieldError(input));

  // Validate each field
  Object.entries(validationRules).forEach(([fieldName, rules]) => {
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (!input) return;

    const value = input.value.trim();

    // Required validation
    if (rules.required && !value) {
      showFieldError(input, rules.message || 'This field is required');
      isValid = false;
      if (!firstErrorField) firstErrorField = input;
      return;
    }

    // Skip other validations if field is empty and not required
    if (!value) return;

    // Pattern validation
    if (rules.pattern && !rules.pattern.test(value)) {
      showFieldError(input, rules.message || 'Invalid format');
      isValid = false;
      if (!firstErrorField) firstErrorField = input;
      return;
    }

    // Min length validation
    if (rules.minLength && value.length < rules.minLength) {
      showFieldError(input, rules.message || `Must be at least ${rules.minLength} characters`);
      isValid = false;
      if (!firstErrorField) firstErrorField = input;
      return;
    }

    // Max length validation
    if (rules.maxLength && value.length > rules.maxLength) {
      showFieldError(input, rules.message || `Must be no more than ${rules.maxLength} characters`);
      isValid = false;
      if (!firstErrorField) firstErrorField = input;
      return;
    }

    // Custom validation function
    if (rules.validate && !rules.validate(value)) {
      showFieldError(input, rules.message || 'Invalid value');
      isValid = false;
      if (!firstErrorField) firstErrorField = input;
    }
  });

  // Focus first error field
  if (!isValid && firstErrorField) {
    firstErrorField.focus();
    firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return isValid;
}

/**
 * Add real-time validation to form inputs
 * @param {HTMLFormElement} form - The form element
 * @param {Object} validationRules - Validation rules object
 */
function addRealtimeValidation(form, validationRules) {
  Object.entries(validationRules).forEach(([fieldName, rules]) => {
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (!input) return;

    // Validate on blur
    input.addEventListener('blur', () => {
      const value = input.value.trim();

      if (rules.required && !value) {
        showFieldError(input, rules.message || 'This field is required');
      } else if (value && rules.pattern && !rules.pattern.test(value)) {
        showFieldError(input, rules.message || 'Invalid format');
      } else if (value && rules.minLength && value.length < rules.minLength) {
        showFieldError(input, rules.message || `Must be at least ${rules.minLength} characters`);
      } else if (value && rules.validate && !rules.validate(value)) {
        showFieldError(input, rules.message || 'Invalid value');
      } else {
        clearFieldError(input);
      }
    });

    // Clear error on input
    input.addEventListener('input', () => {
      if (input.classList.contains('input-error')) {
        clearFieldError(input);
      }
    });
  });
}

// ============================================================================
// Network Error Handling
// ============================================================================

let isOnline = navigator.onLine;
let offlineIndicator = null;

/**
 * Show offline indicator banner
 */
function showOfflineIndicator() {
  if (offlineIndicator) return;

  offlineIndicator = document.createElement('div');
  offlineIndicator.className = 'offline-indicator';
  offlineIndicator.setAttribute('role', 'status');
  offlineIndicator.setAttribute('aria-live', 'polite');
  offlineIndicator.innerHTML = `
    <span aria-hidden="true">📡</span>
    <span>You're offline. Some features may be unavailable.</span>
  `;

  document.body.appendChild(offlineIndicator);

  if (typeof announceToScreenReader === 'function') {
    announceToScreenReader('You are now offline. Some features may be unavailable.', 'polite');
  }
}

/**
 * Hide offline indicator banner
 */
function hideOfflineIndicator() {
  if (!offlineIndicator) return;

  offlineIndicator.classList.add('hiding');
  setTimeout(() => {
    if (offlineIndicator) {
      offlineIndicator.remove();
      offlineIndicator = null;
    }
  }, 300);

  if (typeof announceToScreenReader === 'function') {
    announceToScreenReader('You are back online.', 'polite');
  }
}

/**
 * Initialize network status monitoring
 */
function initNetworkMonitoring() {
  window.addEventListener('online', () => {
    isOnline = true;
    hideOfflineIndicator();
  });

  window.addEventListener('offline', () => {
    isOnline = false;
    showOfflineIndicator();
  });

  // Show indicator if already offline
  if (!isOnline) {
    showOfflineIndicator();
  }
}

/**
 * Show network error message with retry option
 * @param {Object} options - Error options
 * @param {string} options.title - Error title
 * @param {string} options.message - Error message
 * @param {Function} options.onRetry - Retry callback function
 * @param {HTMLElement} options.container - Container to show error in (optional)
 * @returns {HTMLElement} The error element
 */
function showNetworkError({ title = 'Connection Error', message = 'Unable to connect to the server.', onRetry, container }) {
  const errorEl = document.createElement('div');
  errorEl.className = 'network-error';
  errorEl.setAttribute('role', 'alert');

  errorEl.innerHTML = `
    <div class="network-error-icon" aria-hidden="true">📡</div>
    <h3 class="network-error-title">${title}</h3>
    <p class="network-error-message">${message}</p>
    ${onRetry ? '<button class="retry-btn ripple-container">Try Again</button>' : ''}
  `;

  if (onRetry) {
    const retryBtn = errorEl.querySelector('.retry-btn');
    retryBtn.addEventListener('click', async () => {
      retryBtn.disabled = true;
      retryBtn.textContent = 'Retrying...';

      try {
        await onRetry();
        errorEl.remove();
      } catch (error) {
        retryBtn.disabled = false;
        retryBtn.textContent = 'Try Again';
        if (typeof shakeElement === 'function') {
          shakeElement(retryBtn);
        }
      }
    });
  }

  if (container) {
    container.innerHTML = '';
    container.appendChild(errorEl);
  } else {
    const mainContent = document.querySelector('main') || document.body;
    mainContent.appendChild(errorEl);
  }

  return errorEl;
}

/**
 * Retry a failed network request with exponential backoff
 * @param {Function} requestFn - Async function that makes the request
 * @param {Object} options - Retry options
 * @param {number} options.maxRetries - Maximum retry attempts (default: 3)
 * @param {number} options.baseDelay - Base delay in ms (default: 1000)
 * @param {number} options.maxDelay - Maximum delay in ms (default: 10000)
 * @param {Function} options.onRetry - Callback called before each retry
 * @returns {Promise} The request result or rejection
 */
async function retryRequest(requestFn, { maxRetries = 3, baseDelay = 1000, maxDelay = 10000, onRetry } = {}) {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error;

      if (attempt < maxRetries) {
        // Calculate delay with exponential backoff
        const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);

        if (onRetry) {
          onRetry(attempt + 1, maxRetries, delay);
        }

        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

// ============================================================================
// Empty State Handling
// ============================================================================

/**
 * Show empty state message
 * @param {Object} options - Empty state options
 * @param {string} options.icon - Empty state icon
 * @param {string} options.title - Empty state title
 * @param {string} options.message - Empty state message
 * @param {string} options.actionText - Action button text (optional)
 * @param {Function} options.onAction - Action button callback (optional)
 * @param {HTMLElement} options.container - Container element
 * @returns {HTMLElement} The empty state element
 */
function showEmptyState({ icon = '📭', title, message, actionText, onAction, container }) {
  const emptyState = document.createElement('div');
  emptyState.className = 'empty-state';
  emptyState.setAttribute('role', 'status');

  emptyState.innerHTML = `
    <div class="empty-state-icon" aria-hidden="true">${icon}</div>
    <h3 class="empty-state-title">${title}</h3>
    <p class="empty-state-message">${message}</p>
    ${actionText ? `<button class="primary-btn ripple-container">${actionText}</button>` : ''}
  `;

  if (actionText && onAction) {
    const actionBtn = emptyState.querySelector('button');
    actionBtn.addEventListener('click', onAction);
  }

  if (container) {
    container.innerHTML = '';
    container.appendChild(emptyState);
  }

  if (typeof announceToScreenReader === 'function') {
    announceToScreenReader(`${title}. ${message}`, 'polite');
  }

  return emptyState;
}

/**
 * Show empty search results
 * @param {string} query - The search query
 * @param {HTMLElement} container - Container element
 * @param {Function} onClear - Callback for clear search action (optional)
 */
function showEmptySearchResults(query, container, onClear) {
  return showEmptyState({
    icon: '🔍',
    title: 'No Results Found',
    message: `We couldn't find any results for "${query}". Try different keywords or clear your search.`,
    actionText: onClear ? 'Clear Search' : null,
    onAction: onClear,
    container
  });
}

/**
 * Show empty list state
 * @param {Object} options - Empty list options
 * @param {string} options.type - Type of items (e.g., "contractors", "jobs")
 * @param {string} options.actionText - Action button text
 * @param {Function} options.onAction - Action button callback
 * @param {HTMLElement} options.container - Container element
 */
function showEmptyList({ type = 'items', actionText, onAction, container }) {
  return showEmptyState({
    icon: '📋',
    title: `No ${type} Yet`,
    message: `You don't have any ${type} yet. ${actionText ? 'Get started now!' : ''}`,
    actionText,
    onAction,
    container
  });
}

// ============================================================================
// 404 / Not Found Errors
// ============================================================================

/**
 * Show 404 not found page
 * @param {Object} options - 404 options
 * @param {string} options.title - Page title (default: "Page Not Found")
 * @param {string} options.message - Error message
 */
function show404Page({ title = 'Page Not Found', message = "The page you're looking for doesn't exist." } = {}) {
  return showErrorPage({
    icon: '🔍',
    title,
    message,
    actionText: 'Go Home',
    onAction: () => {
      window.location.href = 'home-feed.html';
    }
  });
}

// ============================================================================
// Permission Errors
// ============================================================================

/**
 * Show permission denied error
 * @param {string} permission - Permission type (camera, location, etc.)
 * @param {HTMLElement} container - Container element (optional)
 */
function showPermissionError(permission, container) {
  const permissionMessages = {
    camera: {
      title: 'Camera Access Denied',
      message: 'We need camera access to scan contractor logos.',
      steps: [
        'Open your device Settings',
        'Find this app in the list',
        'Enable Camera permission',
        'Return here and try again'
      ]
    },
    location: {
      title: 'Location Access Denied',
      message: 'We need location access to find nearby contractors.',
      steps: [
        'Open your device Settings',
        'Find this app in the list',
        'Enable Location permission',
        'Return here and try again'
      ]
    },
    notifications: {
      title: 'Notification Access Denied',
      message: 'Enable notifications to get updates about your jobs.',
      steps: [
        'Open your device Settings',
        'Find this app in the list',
        'Enable Notifications',
        'Return here to continue'
      ]
    }
  };

  const config = permissionMessages[permission] || {
    title: 'Permission Denied',
    message: `This feature requires ${permission} permission.`,
    steps: ['Open Settings', 'Enable the required permission', 'Try again']
  };

  const errorEl = document.createElement('div');
  errorEl.className = 'permission-error';
  errorEl.setAttribute('role', 'alert');

  errorEl.innerHTML = `
    <div class="permission-error-icon" aria-hidden="true">🔒</div>
    <h2 class="permission-error-title">${config.title}</h2>
    <p class="permission-error-message">${config.message}</p>
    <div class="permission-error-steps">
      <p><strong>How to enable:</strong></p>
      <ol>
        ${config.steps.map(step => `<li>${step}</li>`).join('')}
      </ol>
    </div>
    <button class="secondary-btn ripple-container" onclick="window.location.reload()">Refresh Page</button>
  `;

  if (container) {
    container.innerHTML = '';
    container.appendChild(errorEl);
  } else {
    return showErrorPage({
      icon: '🔒',
      title: config.title,
      message: `${config.message}\n\nHow to enable:\n${config.steps.join('\n')}`,
      actionText: 'Refresh Page',
      onAction: () => window.location.reload()
    });
  }

  return errorEl;
}

// ============================================================================
// Session & Auth Errors
// ============================================================================

/**
 * Show session expired error
 */
function showSessionExpired() {
  return showErrorPage({
    icon: '⏱️',
    title: 'Session Expired',
    message: 'Your session has expired for security. Please sign in again.',
    actionText: 'Sign In',
    onAction: () => {
      // Clear any stored session data
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = 'splash.html';
    }
  });
}

// ============================================================================
// Payment Errors
// ============================================================================

/**
 * Show payment error
 * @param {Object} options - Payment error options
 * @param {string} options.type - Error type: 'declined', 'invalid', 'network'
 * @param {string} options.message - Custom error message (optional)
 * @param {Function} options.onRetry - Retry callback (optional)
 */
function showPaymentError({ type = 'declined', message, onRetry }) {
  const errorMessages = {
    declined: {
      title: 'Payment Declined',
      message: message || 'Your payment method was declined. Please try a different card or contact your bank.'
    },
    invalid: {
      title: 'Invalid Payment',
      message: message || 'The payment information you entered is invalid. Please check and try again.'
    },
    network: {
      title: 'Payment Failed',
      message: message || 'Unable to process payment due to a connection error. Please try again.'
    }
  };

  const config = errorMessages[type] || errorMessages.declined;

  showErrorBanner({
    type: 'error',
    title: config.title,
    message: config.message,
    dismissible: true
  });

  if (typeof toast !== 'undefined') {
    toast.error(config.title, config.message, {
      duration: 6000,
      dismissible: true
    });
  }
}

// ============================================================================
// Loading Failures
// ============================================================================

/**
 * Show loading failure state
 * @param {Object} options - Loading failure options
 * @param {string} options.message - Error message
 * @param {Function} options.onRetry - Retry callback
 * @param {HTMLElement} options.container - Container element
 */
function showLoadingFailure({ message = 'Failed to load content.', onRetry, container }) {
  const errorEl = document.createElement('div');
  errorEl.className = 'loading-failure';
  errorEl.setAttribute('role', 'alert');

  errorEl.innerHTML = `
    <div class="loading-failure-icon" aria-hidden="true">⚠️</div>
    <p class="loading-failure-message">${message}</p>
    ${onRetry ? '<button class="retry-btn ripple-container">Try Again</button>' : ''}
  `;

  if (onRetry) {
    const retryBtn = errorEl.querySelector('.retry-btn');
    retryBtn.addEventListener('click', async () => {
      retryBtn.disabled = true;
      retryBtn.textContent = 'Loading...';

      try {
        await onRetry();
        errorEl.remove();
      } catch (error) {
        retryBtn.disabled = false;
        retryBtn.textContent = 'Try Again';
        if (typeof shakeElement === 'function') {
          shakeElement(retryBtn);
        }
      }
    });
  }

  if (container) {
    container.innerHTML = '';
    container.appendChild(errorEl);
  }

  return errorEl;
}

// ============================================================================
// Error Logging & Tracking
// ============================================================================

const errorLog = [];

/**
 * Log error for debugging/analytics
 * @param {Object} error - Error object or details
 * @param {string} context - Context where error occurred
 */
function logError(error, context = 'unknown') {
  const errorEntry = {
    timestamp: new Date().toISOString(),
    context,
    message: error.message || String(error),
    stack: error.stack || null,
    userAgent: navigator.userAgent,
    url: window.location.href
  };

  errorLog.push(errorEntry);

  // Keep only last 50 errors
  if (errorLog.length > 50) {
    errorLog.shift();
  }

  // Log to console in development
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.error(`[${context}]`, error);
  }

  // Send to analytics/logging service (implement as needed)
  // sendToErrorTracking(errorEntry);
}

/**
 * Get recent error log entries
 * @param {number} count - Number of recent errors to retrieve
 * @returns {Array} Recent error entries
 */
function getRecentErrors(count = 10) {
  return errorLog.slice(-count);
}

// ============================================================================
// Global Error Handler
// ============================================================================

/**
 * Initialize global error handling
 */
function initGlobalErrorHandling() {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    logError(event.reason, 'unhandled_promise');

    // Show user-friendly error
    if (typeof toast !== 'undefined') {
      toast.error('Something went wrong', 'An unexpected error occurred. Please try again.', {
        duration: 5000
      });
    }
  });

  // Handle global errors
  window.addEventListener('error', (event) => {
    logError(event.error || event.message, 'global_error');
  });
}

// ============================================================================
// Initialization
// ============================================================================

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initNetworkMonitoring();
    initGlobalErrorHandling();
  });
} else {
  initNetworkMonitoring();
  initGlobalErrorHandling();
}

// ============================================================================
// Exports
// ============================================================================

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    // Error display
    showErrorPage,
    showErrorBanner,
    clearErrorBanners,

    // Form validation
    showFieldError,
    clearFieldError,
    validateForm,
    addRealtimeValidation,

    // Network errors
    showOfflineIndicator,
    hideOfflineIndicator,
    showNetworkError,
    retryRequest,

    // Empty states
    showEmptyState,
    showEmptySearchResults,
    showEmptyList,

    // Specific errors
    show404Page,
    showPermissionError,
    showSessionExpired,
    showPaymentError,
    showLoadingFailure,

    // Error logging
    logError,
    getRecentErrors,

    // Initialization
    initNetworkMonitoring,
    initGlobalErrorHandling
  };
}
