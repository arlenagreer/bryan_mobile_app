/**
 * Navigation System - Contractor Match Storyboards
 * Handles page transitions and routing
 */

/* ===== NAVIGATION STATE ===== */
const NavigationState = {
  history: [],
  currentScreen: null,
  transitionInProgress: false
};

/* ===== TRANSITION TYPES ===== */
const Transitions = {
  FADE: 'fade',
  SLIDE_LEFT: 'slide-left',
  SLIDE_RIGHT: 'slide-right',
  SLIDE_UP: 'slide-up',
  SLIDE_DOWN: 'slide-down',
  PULSE: 'pulse'
};

/* ===== NAVIGATION FUNCTIONS ===== */

/**
 * Navigate to a new screen
 * @param {string} url - URL or path to navigate to
 * @param {string} transition - Transition type
 * @param {object} options - Navigation options
 */
function navigateTo(url, transition = Transitions.FADE, options = {}) {
  if (NavigationState.transitionInProgress) {
    console.warn('Transition already in progress');
    return;
  }

  NavigationState.transitionInProgress = true;

  const body = document.body;
  const duration = 200; // matches --duration-base

  // Add current screen to history if not already there
  if (NavigationState.currentScreen && !options.replace) {
    NavigationState.history.push(NavigationState.currentScreen);
  }

  // Apply exit transition
  switch (transition) {
    case Transitions.FADE:
      body.style.opacity = '0';
      body.style.transition = `opacity ${duration}ms var(--easing-standard)`;
      break;

    case Transitions.SLIDE_LEFT:
      body.style.transform = 'translateX(-100%)';
      body.style.transition = `transform ${duration}ms var(--easing-standard)`;
      break;

    case Transitions.SLIDE_RIGHT:
      body.style.transform = 'translateX(100%)';
      body.style.transition = `transform ${duration}ms var(--easing-standard)`;
      break;

    case Transitions.SLIDE_UP:
      body.style.transform = 'translateY(-100%)';
      body.style.transition = `transform ${duration}ms var(--easing-standard)`;
      break;

    case Transitions.SLIDE_DOWN:
      body.style.transform = 'translateY(100%)';
      body.style.transition = `transform ${duration}ms var(--easing-standard)`;
      break;

    case Transitions.PULSE:
      body.style.transform = 'scale(1.05)';
      body.style.opacity = '0';
      body.style.transition = `all ${duration}ms var(--easing-standard)`;
      break;
  }

  // Navigate after transition
  setTimeout(() => {
    window.location.href = url;
  }, duration);
}

/**
 * Navigate back to previous screen
 * @param {string} transition - Transition type
 */
function navigateBack(transition = Transitions.SLIDE_RIGHT) {
  if (NavigationState.history.length === 0) {
    console.warn('No history to go back to');
    return;
  }

  const previousScreen = NavigationState.history.pop();
  navigateTo(previousScreen, transition, { replace: true });
}

/**
 * Initialize navigation for current screen
 * @param {string} screenName - Name of current screen
 */
function initNavigation(screenName) {
  NavigationState.currentScreen = screenName;
  NavigationState.transitionInProgress = false;

  // Apply enter transition
  const body = document.body;
  body.style.opacity = '0';
  body.style.transform = 'none';

  // Trigger reflow
  body.offsetHeight;

  // Fade in
  requestAnimationFrame(() => {
    body.style.transition = 'opacity 200ms var(--easing-standard)';
    body.style.opacity = '1';
  });

  // Setup back button handlers
  setupBackButtonHandlers();
}

/**
 * Setup back button event handlers
 */
function setupBackButtonHandlers() {
  const backButtons = document.querySelectorAll('[data-nav-back]');
  backButtons.forEach(button => {
    button.addEventListener('click', () => {
      const target = button.dataset.navBack;
      if (target) {
        navigateTo(target, Transitions.SLIDE_RIGHT);
      } else {
        navigateBack();
      }
    });
  });
}

/**
 * Setup navigation link handlers
 * @param {string} selector - CSS selector for navigation links
 */
function setupNavigationLinks(selector = '[data-nav]') {
  const links = document.querySelectorAll(selector);
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const url = link.dataset.nav || link.href;
      const transition = link.dataset.navTransition || Transitions.FADE;
      navigateTo(url, transition);
    });
  });
}

/**
 * Create a navigation link element
 * @param {object} config - Link configuration
 * @returns {HTMLAnchorElement}
 */
function createNavLink(config) {
  const { href, text, transition = Transitions.FADE, className = '' } = config;

  const link = document.createElement('a');
  link.href = href;
  link.textContent = text;
  link.className = className;
  link.dataset.nav = href;
  link.dataset.navTransition = transition;

  return link;
}

/**
 * Show loading state during navigation
 */
function showNavigationLoading() {
  const loader = document.createElement('div');
  loader.className = 'navigation-loader';
  loader.innerHTML = '<div class="spinner"></div>';
  loader.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
  `;
  document.body.appendChild(loader);
}

/**
 * Hide navigation loading state
 */
function hideNavigationLoading() {
  const loader = document.querySelector('.navigation-loader');
  if (loader) {
    loader.remove();
  }
}

/**
 * Handle browser back button
 */
window.addEventListener('popstate', (event) => {
  if (event.state && event.state.screen) {
    NavigationState.currentScreen = event.state.screen;
    // Reload page or update content
    location.reload();
  }
});

/**
 * Get current navigation state
 * @returns {object}
 */
function getNavigationState() {
  return {
    ...NavigationState,
    historyLength: NavigationState.history.length
  };
}

/**
 * Clear navigation history
 */
function clearNavigationHistory() {
  NavigationState.history = [];
}

/**
 * Check if can navigate back
 * @returns {boolean}
 */
function canNavigateBack() {
  return NavigationState.history.length > 0;
}

/**
 * Preload screen for faster navigation
 * @param {string} url - URL to preload
 */
function preloadScreen(url) {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = url;
  document.head.appendChild(link);
}

/**
 * Navigate with confirmation
 * @param {string} url - URL to navigate to
 * @param {string} message - Confirmation message
 * @param {string} transition - Transition type
 */
function navigateWithConfirmation(url, message, transition = Transitions.FADE) {
  if (confirm(message)) {
    navigateTo(url, transition);
  }
}

/**
 * Replace current screen in history
 * @param {string} url - URL to navigate to
 * @param {string} transition - Transition type
 */
function replaceScreen(url, transition = Transitions.FADE) {
  navigateTo(url, transition, { replace: true });
}

/* ===== ROUTE DEFINITIONS ===== */
const Routes = {
  SPLASH: 'splash.html',
  ONBOARDING: 'onboarding.html',
  PERMISSIONS: 'permissions.html',
  CAMERA_CAPTURE: 'camera-capture.html',
  SCANNING: 'scanning.html',
  PARSE_REVIEW: 'parse-review.html',
  CONTRACTOR_PROFILE: 'contractor-profile.html',
  HOME_FEED: 'home-feed.html',
  POST_JOB_WIZARD: 'post-job-wizard.html',
  MATCH_RESULTS: 'match-results.html',
  LEAD_PREVIEW: 'lead-preview.html',
  CHECKOUT: 'checkout.html',
  MESSAGING: 'messaging.html',
  CONTRACTOR_DASHBOARD: 'contractor-dashboard.html'
};

/* ===== FLOW HELPERS ===== */

/**
 * Start the app flow from splash
 */
function startAppFlow() {
  navigateTo(Routes.SPLASH, Transitions.FADE);
}

/**
 * Start onboarding flow
 */
function startOnboardingFlow() {
  navigateTo(Routes.ONBOARDING, Transitions.FADE);
}

/**
 * Start capture flow
 */
function startCaptureFlow() {
  navigateTo(Routes.CAMERA_CAPTURE, Transitions.SLIDE_UP);
}

/**
 * Start job posting flow
 */
function startJobPostingFlow() {
  navigateTo(Routes.POST_JOB_WIZARD, Transitions.SLIDE_LEFT);
}

/**
 * Go to home feed
 */
function goToHome() {
  clearNavigationHistory();
  navigateTo(Routes.HOME_FEED, Transitions.FADE);
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    navigateTo,
    navigateBack,
    initNavigation,
    setupNavigationLinks,
    createNavLink,
    showNavigationLoading,
    hideNavigationLoading,
    getNavigationState,
    clearNavigationHistory,
    canNavigateBack,
    preloadScreen,
    navigateWithConfirmation,
    replaceScreen,
    Transitions,
    Routes,
    startAppFlow,
    startOnboardingFlow,
    startCaptureFlow,
    startJobPostingFlow,
    goToHome
  };
}
