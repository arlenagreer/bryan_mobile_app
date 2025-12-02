/**
 * Responsive Refinement JavaScript
 * Dynamic responsive behaviors and utilities for Contractor Match
 *
 * Features:
 * - Breakpoint detection and change events
 * - Viewport utilities
 * - Orientation change handling
 * - Dynamic component initialization
 * - Mobile/tablet/desktop feature toggles
 * - Responsive image loading
 * - Device capability detection
 */

// ============================================================================
// BREAKPOINT CONFIGURATION
// ============================================================================

const BREAKPOINTS = {
  mobile: { min: 0, max: 767 },
  tablet: { min: 768, max: 1023 },
  desktop: { min: 1024, max: Infinity }
};

const ORIENTATIONS = {
  portrait: 'portrait',
  landscape: 'landscape'
};

// ============================================================================
// BREAKPOINT DETECTION
// ============================================================================

/**
 * Get current breakpoint
 * @returns {string} 'mobile' | 'tablet' | 'desktop'
 */
function getCurrentBreakpoint() {
  const width = window.innerWidth;

  if (width <= BREAKPOINTS.mobile.max) return 'mobile';
  if (width >= BREAKPOINTS.tablet.min && width <= BREAKPOINTS.tablet.max) return 'tablet';
  return 'desktop';
}

/**
 * Get current orientation
 * @returns {string} 'portrait' | 'landscape'
 */
function getCurrentOrientation() {
  return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
}

/**
 * Check if current viewport matches breakpoint
 * @param {string} breakpoint - 'mobile' | 'tablet' | 'desktop'
 * @returns {boolean}
 */
function isBreakpoint(breakpoint) {
  return getCurrentBreakpoint() === breakpoint;
}

/**
 * Check if viewport is at least the specified breakpoint
 * @param {string} breakpoint - 'mobile' | 'tablet' | 'desktop'
 * @returns {boolean}
 */
function isBreakpointOrLarger(breakpoint) {
  const current = getCurrentBreakpoint();
  const order = ['mobile', 'tablet', 'desktop'];
  return order.indexOf(current) >= order.indexOf(breakpoint);
}

/**
 * Check if viewport is at most the specified breakpoint
 * @param {string} breakpoint - 'mobile' | 'tablet' | 'desktop'
 * @returns {boolean}
 */
function isBreakpointOrSmaller(breakpoint) {
  const current = getCurrentBreakpoint();
  const order = ['mobile', 'tablet', 'desktop'];
  return order.indexOf(current) <= order.indexOf(breakpoint);
}

// ============================================================================
// VIEWPORT UTILITIES
// ============================================================================

/**
 * Get viewport dimensions
 * @returns {Object} { width, height, aspectRatio }
 */
function getViewport() {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    aspectRatio: window.innerWidth / window.innerHeight
  };
}

/**
 * Get safe area insets (for notched devices)
 * @returns {Object} { top, right, bottom, left }
 */
function getSafeAreaInsets() {
  const style = getComputedStyle(document.documentElement);

  return {
    top: parseInt(style.getPropertyValue('env(safe-area-inset-top)')) || 0,
    right: parseInt(style.getPropertyValue('env(safe-area-inset-right)')) || 0,
    bottom: parseInt(style.getPropertyValue('env(safe-area-inset-bottom)')) || 0,
    left: parseInt(style.getPropertyValue('env(safe-area-inset-left)')) || 0
  };
}

/**
 * Check if device has notch/safe areas
 * @returns {boolean}
 */
function hasNotch() {
  const insets = getSafeAreaInsets();
  return insets.top > 0 || insets.bottom > 0;
}

/**
 * Get viewport height accounting for mobile browser UI
 * @returns {number} Height in pixels
 */
function getActualViewportHeight() {
  // Use visualViewport API if available (more accurate on mobile)
  if (window.visualViewport) {
    return window.visualViewport.height;
  }
  return window.innerHeight;
}

/**
 * Set CSS custom property for actual viewport height
 * Useful for fixing 100vh issues on mobile
 */
function setViewportHeightProperty() {
  const vh = getActualViewportHeight() * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}

// ============================================================================
// DEVICE CAPABILITY DETECTION
// ============================================================================

/**
 * Check if device supports touch
 * @returns {boolean}
 */
function isTouchDevice() {
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    navigator.msMaxTouchPoints > 0
  );
}

/**
 * Check if device supports hover
 * @returns {boolean}
 */
function supportsHover() {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Check if device is likely a phone
 * @returns {boolean}
 */
function isMobilePhone() {
  return isBreakpoint('mobile') && isTouchDevice();
}

/**
 * Check if device is likely a tablet
 * @returns {boolean}
 */
function isTablet() {
  return isBreakpoint('tablet') && isTouchDevice();
}

/**
 * Check if device is desktop/laptop
 * @returns {boolean}
 */
function isDesktop() {
  return isBreakpoint('desktop');
}

/**
 * Get device pixel ratio
 * @returns {number}
 */
function getDevicePixelRatio() {
  return window.devicePixelRatio || 1;
}

/**
 * Check if device has Retina display (2x or higher)
 * @returns {boolean}
 */
function isRetinaDisplay() {
  return getDevicePixelRatio() >= 2;
}

/**
 * Detect iOS device
 * @returns {boolean}
 */
function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
}

/**
 * Detect Android device
 * @returns {boolean}
 */
function isAndroid() {
  return /Android/.test(navigator.userAgent);
}

/**
 * Get device info
 * @returns {Object}
 */
function getDeviceInfo() {
  return {
    breakpoint: getCurrentBreakpoint(),
    orientation: getCurrentOrientation(),
    viewport: getViewport(),
    touchDevice: isTouchDevice(),
    supportsHover: supportsHover(),
    devicePixelRatio: getDevicePixelRatio(),
    isRetina: isRetinaDisplay(),
    hasNotch: hasNotch(),
    platform: {
      ios: isIOS(),
      android: isAndroid(),
      desktop: !isIOS() && !isAndroid()
    }
  };
}

// ============================================================================
// BREAKPOINT CHANGE EVENTS
// ============================================================================

let currentBreakpoint = getCurrentBreakpoint();
let currentOrientation = getCurrentOrientation();
let resizeTimeout = null;
const breakpointChangeCallbacks = [];
const orientationChangeCallbacks = [];

/**
 * Register callback for breakpoint changes
 * @param {Function} callback - Called with (newBreakpoint, oldBreakpoint)
 * @returns {Function} Unregister function
 */
function onBreakpointChange(callback) {
  breakpointChangeCallbacks.push(callback);

  // Return unregister function
  return () => {
    const index = breakpointChangeCallbacks.indexOf(callback);
    if (index > -1) {
      breakpointChangeCallbacks.splice(index, 1);
    }
  };
}

/**
 * Register callback for orientation changes
 * @param {Function} callback - Called with (newOrientation, oldOrientation)
 * @returns {Function} Unregister function
 */
function onOrientationChange(callback) {
  orientationChangeCallbacks.push(callback);

  // Return unregister function
  return () => {
    const index = orientationChangeCallbacks.indexOf(callback);
    if (index > -1) {
      orientationChangeCallbacks.splice(index, 1);
    }
  };
}

/**
 * Handle resize events with debouncing
 */
function handleResize() {
  clearTimeout(resizeTimeout);

  resizeTimeout = setTimeout(() => {
    const newBreakpoint = getCurrentBreakpoint();
    const newOrientation = getCurrentOrientation();

    // Check breakpoint change
    if (newBreakpoint !== currentBreakpoint) {
      const oldBreakpoint = currentBreakpoint;
      currentBreakpoint = newBreakpoint;

      // Update body class
      document.body.classList.remove('breakpoint-mobile', 'breakpoint-tablet', 'breakpoint-desktop');
      document.body.classList.add(`breakpoint-${newBreakpoint}`);

      // Trigger callbacks
      breakpointChangeCallbacks.forEach(callback => {
        callback(newBreakpoint, oldBreakpoint);
      });

      console.log(`Breakpoint changed: ${oldBreakpoint} → ${newBreakpoint}`);
    }

    // Check orientation change
    if (newOrientation !== currentOrientation) {
      const oldOrientation = currentOrientation;
      currentOrientation = newOrientation;

      // Update body class
      document.body.classList.remove('orientation-portrait', 'orientation-landscape');
      document.body.classList.add(`orientation-${newOrientation}`);

      // Trigger callbacks
      orientationChangeCallbacks.forEach(callback => {
        callback(newOrientation, oldOrientation);
      });

      console.log(`Orientation changed: ${oldOrientation} → ${newOrientation}`);
    }

    // Update viewport height property
    setViewportHeightProperty();
  }, 250); // 250ms debounce
}

// ============================================================================
// MEDIA QUERY MATCHING
// ============================================================================

/**
 * Create media query listener with callback
 * @param {string} query - Media query string
 * @param {Function} callback - Called with (matches) boolean
 * @returns {Function} Cleanup function
 */
function matchMedia(query, callback) {
  const mediaQuery = window.matchMedia(query);

  const handler = (e) => {
    callback(e.matches);
  };

  // Initial call
  callback(mediaQuery.matches);

  // Listen for changes
  mediaQuery.addEventListener('change', handler);

  // Return cleanup function
  return () => {
    mediaQuery.removeEventListener('change', handler);
  };
}

/**
 * Common media query utilities
 */
const mediaQueries = {
  mobile: '(max-width: 767px)',
  tablet: '(min-width: 768px) and (max-width: 1023px)',
  desktop: '(min-width: 1024px)',
  tabletPortrait: '(min-width: 768px) and (max-width: 1023px) and (orientation: portrait)',
  tabletLandscape: '(min-width: 768px) and (max-width: 1023px) and (orientation: landscape)',
  portrait: '(orientation: portrait)',
  landscape: '(orientation: landscape)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
  darkMode: '(prefers-color-scheme: dark)',
  highContrast: '(prefers-contrast: high)',
  reducedData: '(prefers-reduced-data: reduce)',
  touch: '(hover: none) and (pointer: coarse)',
  hover: '(hover: hover) and (pointer: fine)'
};

/**
 * Check if media query matches
 * @param {string} queryName - Key from mediaQueries object
 * @returns {boolean}
 */
function matchesMediaQuery(queryName) {
  const query = mediaQueries[queryName];
  if (!query) {
    console.warn(`Unknown media query: ${queryName}`);
    return false;
  }
  return window.matchMedia(query).matches;
}

// ============================================================================
// RESPONSIVE IMAGE LOADING
// ============================================================================

/**
 * Load appropriate image based on breakpoint and pixel ratio
 * @param {HTMLImageElement} img - Image element
 * @param {Object} sources - { mobile: '', tablet: '', desktop: '', retina: {} }
 */
function loadResponsiveImage(img, sources) {
  const breakpoint = getCurrentBreakpoint();
  const isRetina = isRetinaDisplay();

  let src = sources[breakpoint];

  // Check for Retina version
  if (isRetina && sources.retina && sources.retina[breakpoint]) {
    src = sources.retina[breakpoint];
  }

  if (src && img.src !== src) {
    img.src = src;
  }
}

/**
 * Load responsive background image
 * @param {HTMLElement} element - Element with background
 * @param {Object} sources - { mobile: '', tablet: '', desktop: '' }
 */
function loadResponsiveBackground(element, sources) {
  const breakpoint = getCurrentBreakpoint();
  const src = sources[breakpoint];

  if (src) {
    element.style.backgroundImage = `url('${src}')`;
  }
}

/**
 * Initialize lazy loading for responsive images
 */
function initResponsiveImageLazyLoading() {
  const images = document.querySelectorAll('img[data-responsive]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        const sources = JSON.parse(img.dataset.responsive || '{}');

        loadResponsiveImage(img, sources);
        observer.unobserve(img);
      }
    });
  }, {
    rootMargin: '50px'
  });

  images.forEach(img => observer.observe(img));
}

// ============================================================================
// DYNAMIC COMPONENT INITIALIZATION
// ============================================================================

/**
 * Initialize components based on breakpoint
 * @param {Object} components - { mobile: fn, tablet: fn, desktop: fn }
 */
function initBreakpointComponents(components) {
  const breakpoint = getCurrentBreakpoint();
  const initFn = components[breakpoint];

  if (initFn && typeof initFn === 'function') {
    initFn();
  }

  // Re-initialize on breakpoint change
  onBreakpointChange((newBreakpoint) => {
    const newInitFn = components[newBreakpoint];
    if (newInitFn && typeof newInitFn === 'function') {
      newInitFn();
    }
  });
}

/**
 * Conditionally execute function based on breakpoint
 * @param {string} breakpoint - Target breakpoint
 * @param {Function} fn - Function to execute
 */
function executeOnBreakpoint(breakpoint, fn) {
  if (getCurrentBreakpoint() === breakpoint) {
    fn();
  }
}

/**
 * Execute function on mobile only
 * @param {Function} fn
 */
function executeOnMobile(fn) {
  executeOnBreakpoint('mobile', fn);
}

/**
 * Execute function on tablet only
 * @param {Function} fn
 */
function executeOnTablet(fn) {
  executeOnBreakpoint('tablet', fn);
}

/**
 * Execute function on desktop only
 * @param {Function} fn
 */
function executeOnDesktop(fn) {
  executeOnBreakpoint('desktop', fn);
}

// ============================================================================
// RESPONSIVE TABLE UTILITIES
// ============================================================================

/**
 * Convert table to card layout on mobile
 * @param {HTMLTableElement} table
 */
function responsiveTable(table) {
  const updateTable = () => {
    if (isBreakpoint('mobile')) {
      table.classList.add('responsive-table-mobile');
    } else {
      table.classList.remove('responsive-table-mobile');
    }
  };

  updateTable();
  onBreakpointChange(updateTable);
}

/**
 * Initialize all responsive tables
 */
function initResponsiveTables() {
  const tables = document.querySelectorAll('table.responsive-table');
  tables.forEach(table => responsiveTable(table));
}

// ============================================================================
// RESPONSIVE NAVIGATION
// ============================================================================

/**
 * Toggle between bottom nav (mobile) and side nav (tablet/desktop)
 */
function initResponsiveNavigation() {
  const bottomNav = document.querySelector('.bottom-nav');
  const sideNav = document.querySelector('.side-nav');

  const updateNav = () => {
    if (isBreakpoint('mobile')) {
      if (bottomNav) bottomNav.style.display = 'flex';
      if (sideNav) sideNav.style.display = 'none';
    } else {
      if (bottomNav) bottomNav.style.display = 'none';
      if (sideNav) sideNav.style.display = 'flex';
    }
  };

  updateNav();
  onBreakpointChange(updateNav);
}

// ============================================================================
// RESPONSIVE MODALS
// ============================================================================

/**
 * Make modal full-screen on mobile, centered on desktop
 * @param {HTMLElement} modal
 */
function responsiveModal(modal) {
  const updateModal = () => {
    if (isBreakpoint('mobile')) {
      modal.classList.add('modal-fullscreen');
    } else {
      modal.classList.remove('modal-fullscreen');
    }
  };

  updateModal();
  onBreakpointChange(updateModal);
}

// ============================================================================
// KEYBOARD/SCREEN READER DETECTION
// ============================================================================

let isUsingKeyboard = false;
let isUsingScreenReader = false;

/**
 * Detect keyboard navigation
 */
function detectKeyboardNavigation() {
  // Detect Tab key for keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      isUsingKeyboard = true;
      document.body.classList.add('using-keyboard');
    }
  });

  // Detect mouse click (remove keyboard class)
  document.addEventListener('mousedown', () => {
    isUsingKeyboard = false;
    document.body.classList.remove('using-keyboard');
  });
}

/**
 * Detect screen reader usage
 */
function detectScreenReader() {
  // Check for common screen reader user agents
  const ua = navigator.userAgent.toLowerCase();
  isUsingScreenReader = ua.includes('nvda') || ua.includes('jaws') || ua.includes('voiceover');

  if (isUsingScreenReader) {
    document.body.classList.add('using-screen-reader');
  }
}

/**
 * Check if user is using keyboard navigation
 * @returns {boolean}
 */
function isKeyboardUser() {
  return isUsingKeyboard;
}

/**
 * Check if user is using screen reader
 * @returns {boolean}
 */
function isScreenReaderUser() {
  return isUsingScreenReader;
}

// ============================================================================
// ACCESSIBILITY UTILITIES
// ============================================================================

/**
 * Check if reduced motion is preferred
 * @returns {boolean}
 */
function prefersReducedMotion() {
  return matchesMediaQuery('reducedMotion');
}

/**
 * Check if dark mode is preferred
 * @returns {boolean}
 */
function prefersDarkMode() {
  return matchesMediaQuery('darkMode');
}

/**
 * Check if high contrast is preferred
 * @returns {boolean}
 */
function prefersHighContrast() {
  return matchesMediaQuery('highContrast');
}

/**
 * Apply accessibility preferences
 */
function applyAccessibilityPreferences() {
  if (prefersReducedMotion()) {
    document.body.classList.add('reduced-motion');
  }

  if (prefersDarkMode()) {
    document.body.classList.add('dark-mode');
  }

  if (prefersHighContrast()) {
    document.body.classList.add('high-contrast');
  }
}

// ============================================================================
// PERFORMANCE UTILITIES
// ============================================================================

/**
 * Throttle function execution
 * @param {Function} fn - Function to throttle
 * @param {number} delay - Delay in milliseconds
 * @returns {Function}
 */
function throttle(fn, delay) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      return fn(...args);
    }
  };
}

/**
 * Debounce function execution
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function}
 */
function debounce(fn, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initialize responsive utilities
 */
function initResponsiveRefinement() {
  console.log('Initializing responsive refinement...');

  // Set initial breakpoint and orientation classes
  document.body.classList.add(`breakpoint-${getCurrentBreakpoint()}`);
  document.body.classList.add(`orientation-${getCurrentOrientation()}`);

  // Set viewport height property
  setViewportHeightProperty();

  // Add device classes
  if (isTouchDevice()) document.body.classList.add('touch-device');
  if (supportsHover()) document.body.classList.add('hover-support');
  if (isIOS()) document.body.classList.add('platform-ios');
  if (isAndroid()) document.body.classList.add('platform-android');
  if (isRetinaDisplay()) document.body.classList.add('retina-display');
  if (hasNotch()) document.body.classList.add('has-notch');

  // Apply accessibility preferences
  applyAccessibilityPreferences();

  // Detect input methods
  detectKeyboardNavigation();
  detectScreenReader();

  // Initialize responsive features
  initResponsiveTables();
  initResponsiveNavigation();
  initResponsiveImageLazyLoading();

  // Listen for resize events
  window.addEventListener('resize', handleResize);

  // Listen for orientation change
  window.addEventListener('orientationchange', () => {
    setTimeout(handleResize, 100);
  });

  // Listen for visualViewport changes (mobile browser UI)
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', setViewportHeightProperty);
  }

  // Log device info
  console.log('Device info:', getDeviceInfo());
  console.log('Responsive refinement initialized');
}

// ============================================================================
// AUTO-INITIALIZATION
// ============================================================================

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initResponsiveRefinement);
} else {
  initResponsiveRefinement();
}

// ============================================================================
// EXPORTS (CommonJS/ES6)
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    // Breakpoint detection
    getCurrentBreakpoint,
    getCurrentOrientation,
    isBreakpoint,
    isBreakpointOrLarger,
    isBreakpointOrSmaller,

    // Viewport utilities
    getViewport,
    getSafeAreaInsets,
    hasNotch,
    getActualViewportHeight,
    setViewportHeightProperty,

    // Device detection
    isTouchDevice,
    supportsHover,
    isMobilePhone,
    isTablet,
    isDesktop,
    getDevicePixelRatio,
    isRetinaDisplay,
    isIOS,
    isAndroid,
    getDeviceInfo,

    // Event listeners
    onBreakpointChange,
    onOrientationChange,

    // Media queries
    matchMedia,
    matchesMediaQuery,
    mediaQueries,

    // Responsive images
    loadResponsiveImage,
    loadResponsiveBackground,
    initResponsiveImageLazyLoading,

    // Component initialization
    initBreakpointComponents,
    executeOnBreakpoint,
    executeOnMobile,
    executeOnTablet,
    executeOnDesktop,

    // UI utilities
    responsiveTable,
    initResponsiveTables,
    initResponsiveNavigation,
    responsiveModal,

    // Input detection
    isKeyboardUser,
    isScreenReaderUser,

    // Accessibility
    prefersReducedMotion,
    prefersDarkMode,
    prefersHighContrast,
    applyAccessibilityPreferences,

    // Performance
    throttle,
    debounce,

    // Initialization
    initResponsiveRefinement
  };
}
