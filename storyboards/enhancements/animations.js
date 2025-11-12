/**
 * Animation Utilities JavaScript
 * Phase 4, Task 4.1
 *
 * Interactive animation handlers for:
 * - Ripple effects on buttons
 * - Toast notifications system
 * - Scroll-based animations
 * - Page transition management
 * - Success animations
 */

/* ============================================
   RIPPLE EFFECT
   ============================================ */

/**
 * Add ripple effect to button on click
 * @param {Event} event - Click event
 */
function createRipple(event) {
  const button = event.currentTarget;

  // Remove existing ripples
  const existingRipples = button.querySelectorAll('.ripple');
  existingRipples.forEach(ripple => ripple.remove());

  // Create ripple element
  const ripple = document.createElement('span');
  ripple.classList.add('ripple');

  // Calculate ripple size and position
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;

  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;

  button.appendChild(ripple);

  // Remove ripple after animation
  setTimeout(() => ripple.remove(), 600);
}

/**
 * Initialize ripple effect on all elements with .ripple-container
 */
function initRippleEffects() {
  const rippleElements = document.querySelectorAll('.ripple-container');

  rippleElements.forEach(element => {
    element.addEventListener('click', createRipple);
  });
}

/* ============================================
   TOAST NOTIFICATIONS
   ============================================ */

const toastContainer = (() => {
  let container = document.querySelector('.toast-container');

  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  return container;
})();

/**
 * Show toast notification
 * @param {Object} options - Toast configuration
 * @param {string} options.title - Toast title
 * @param {string} options.message - Toast message
 * @param {string} options.type - Toast type (success, error, warning, info)
 * @param {number} options.duration - Auto-dismiss duration in ms (default: 4000)
 * @param {boolean} options.dismissible - Show close button (default: true)
 */
function showToast({ title, message, type = 'info', duration = 4000, dismissible = true }) {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'polite');

  // Icon mapping
  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  // Build toast HTML
  toast.innerHTML = `
    <span class="toast-icon" aria-hidden="true">${icons[type]}</span>
    <div class="toast-content">
      ${title ? `<div class="toast-title">${title}</div>` : ''}
      ${message ? `<div class="toast-message">${message}</div>` : ''}
    </div>
    ${dismissible ? '<button class="toast-close" aria-label="Close">×</button>' : ''}
  `;

  // Add to container
  toastContainer.appendChild(toast);

  // Close handler
  const closeToast = () => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 200);
  };

  // Add close button listener
  if (dismissible) {
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', closeToast);
  }

  // Auto-dismiss
  if (duration > 0) {
    setTimeout(closeToast, duration);
  }

  // Announce to screen readers
  announceToScreenReader(`${title ? title + ': ' : ''}${message}`);

  return toast;
}

/**
 * Convenience methods for different toast types
 */
const toast = {
  success: (title, message, options = {}) =>
    showToast({ ...options, title, message, type: 'success' }),

  error: (title, message, options = {}) =>
    showToast({ ...options, title, message, type: 'error' }),

  warning: (title, message, options = {}) =>
    showToast({ ...options, title, message, type: 'warning' }),

  info: (title, message, options = {}) =>
    showToast({ ...options, title, message, type: 'info' })
};

/* ============================================
   PAGE TRANSITIONS
   ============================================ */

let pageTransitionOverlay = null;

/**
 * Show page transition overlay
 */
function showPageTransition() {
  if (!pageTransitionOverlay) {
    pageTransitionOverlay = document.createElement('div');
    pageTransitionOverlay.className = 'page-transition-overlay';
    pageTransitionOverlay.innerHTML = '<div class="page-transition-spinner"></div>';
    document.body.appendChild(pageTransitionOverlay);
  }

  // Force reflow
  pageTransitionOverlay.offsetHeight;

  pageTransitionOverlay.classList.add('active');
}

/**
 * Hide page transition overlay
 */
function hidePageTransition() {
  if (pageTransitionOverlay) {
    pageTransitionOverlay.classList.remove('active');
  }
}

/**
 * Navigate to page with transition
 * @param {string} url - Target URL
 * @param {number} delay - Transition delay in ms (default: 300)
 */
function navigateWithTransition(url, delay = 300) {
  showPageTransition();

  setTimeout(() => {
    window.location.href = url;
  }, delay);
}

/* ============================================
   SCROLL ANIMATIONS
   ============================================ */

/**
 * Intersection Observer for scroll-based animations
 */
const scrollObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        // Optionally unobserve after animation
        if (entry.target.dataset.animateOnce !== undefined) {
          scrollObserver.unobserve(entry.target);
        }
      } else if (entry.target.dataset.animateRepeat !== undefined) {
        entry.target.classList.remove('visible');
      }
    });
  },
  {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  }
);

/**
 * Initialize scroll animations
 */
function initScrollAnimations() {
  const fadeElements = document.querySelectorAll('.fade-in-scroll');
  const scaleElements = document.querySelectorAll('.scale-in-scroll');

  [...fadeElements, ...scaleElements].forEach(el => {
    scrollObserver.observe(el);
  });
}

/* ============================================
   STAGGERED ANIMATIONS
   ============================================ */

/**
 * Initialize staggered entrance animations
 */
function initStaggeredAnimations() {
  const staggerContainers = document.querySelectorAll('.stagger-container');

  staggerContainers.forEach(container => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // Trigger animations
            entry.target.style.opacity = '1';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(container);
  });
}

/* ============================================
   SUCCESS ANIMATIONS
   ============================================ */

/**
 * Create animated checkmark SVG
 * @returns {SVGElement} - Checkmark SVG element
 */
function createSuccessCheckmark() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('success-checkmark');
  svg.setAttribute('viewBox', '0 0 52 52');

  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.classList.add('success-checkmark-circle');
  circle.setAttribute('cx', '26');
  circle.setAttribute('cy', '26');
  circle.setAttribute('r', '25');
  circle.setAttribute('fill', 'none');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.classList.add('success-checkmark-check');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke-width', '3');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('d', 'M14.1 27.2l7.1 7.2 16.7-16.8');

  svg.appendChild(circle);
  svg.appendChild(path);

  return svg;
}

/**
 * Show success animation in element
 * @param {HTMLElement} container - Container element
 * @param {Function} callback - Callback after animation completes
 */
function showSuccessAnimation(container, callback) {
  const checkmark = createSuccessCheckmark();
  container.appendChild(checkmark);

  // Wait for animation to complete
  setTimeout(() => {
    if (callback) callback();
  }, 900);
}

/**
 * Create confetti animation
 * @param {HTMLElement} container - Container element
 * @param {number} count - Number of confetti pieces (default: 50)
 */
function createConfetti(container, count = 50) {
  const colors = ['#1E3A8A', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6'];

  for (let i = 0; i < count; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti-piece';
    confetti.style.left = `${Math.random() * 100}%`;
    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDelay = `${Math.random() * 200}ms`;
    confetti.style.animationDuration = `${2000 + Math.random() * 1000}ms`;

    container.appendChild(confetti);

    // Remove after animation
    setTimeout(() => confetti.remove(), 3000 + Math.random() * 1000);
  }
}

/* ============================================
   SKELETON SCREEN
   ============================================ */

/**
 * Create skeleton loader for an element
 * @param {string} type - Skeleton type (text, text-lg, circle, rect, card)
 * @param {Object} options - Configuration options
 * @returns {HTMLElement} - Skeleton element
 */
function createSkeleton(type = 'rect', options = {}) {
  const skeleton = document.createElement('div');
  skeleton.className = `skeleton skeleton-${type}`;

  if (options.width) skeleton.style.width = options.width;
  if (options.height) skeleton.style.height = options.height;

  return skeleton;
}

/**
 * Show skeleton screen in container
 * @param {HTMLElement} container - Container element
 * @param {string} layout - Layout type (list, grid, card)
 */
function showSkeleton(container, layout = 'list') {
  container.innerHTML = '';
  container.classList.add('skeleton-container');

  if (layout === 'list') {
    for (let i = 0; i < 5; i++) {
      const item = document.createElement('div');
      item.className = 'skeleton-list-item';
      item.innerHTML = `
        <div class="skeleton skeleton-circle"></div>
        <div style="flex: 1;">
          <div class="skeleton skeleton-text" style="width: 60%;"></div>
          <div class="skeleton skeleton-text" style="width: 80%;"></div>
        </div>
      `;
      container.appendChild(item);
    }
  } else if (layout === 'grid') {
    container.classList.add('skeleton-grid');
    for (let i = 0; i < 6; i++) {
      const card = createSkeleton('card');
      container.appendChild(card);
    }
  } else if (layout === 'card') {
    container.innerHTML = `
      <div class="skeleton skeleton-rect" style="height: 200px; margin-bottom: 16px;"></div>
      <div class="skeleton skeleton-text-lg" style="width: 70%; margin-bottom: 12px;"></div>
      <div class="skeleton skeleton-text" style="width: 90%;"></div>
      <div class="skeleton skeleton-text" style="width: 85%;"></div>
      <div class="skeleton skeleton-text" style="width: 60%;"></div>
    `;
  }
}

/**
 * Hide skeleton and show content
 * @param {HTMLElement} container - Container element
 * @param {string} content - HTML content to display
 */
function hideSkeleton(container, content) {
  container.classList.remove('skeleton-container');
  container.innerHTML = content;
}

/* ============================================
   FLOATING ACTION BUTTON (FAB)
   ============================================ */

/**
 * Create floating action button
 * @param {Object} options - FAB configuration
 * @param {string} options.icon - Button icon (emoji or text)
 * @param {Function} options.onClick - Click handler
 * @param {string} options.position - Position (default: bottom-right)
 * @returns {HTMLElement} - FAB element
 */
function createFAB({ icon = '+', onClick, position = 'bottom-right' }) {
  const fab = document.createElement('button');
  fab.className = 'fab fab-enter';
  fab.innerHTML = icon;
  fab.setAttribute('aria-label', 'Action button');

  if (onClick) {
    fab.addEventListener('click', onClick);
  }

  document.body.appendChild(fab);

  return fab;
}

/* ============================================
   SCREEN READER ANNOUNCEMENTS
   ============================================ */

let srAnnouncer = null;

/**
 * Announce message to screen readers
 * @param {string} message - Message to announce
 * @param {string} priority - Priority level (polite or assertive)
 */
function announceToScreenReader(message, priority = 'polite') {
  if (!srAnnouncer) {
    srAnnouncer = document.createElement('div');
    srAnnouncer.className = 'sr-only-animate';
    srAnnouncer.setAttribute('role', 'status');
    srAnnouncer.setAttribute('aria-live', priority);
    document.body.appendChild(srAnnouncer);
  }

  // Clear previous announcement
  srAnnouncer.textContent = '';

  // Force reflow
  srAnnouncer.offsetHeight;

  // Add new announcement
  srAnnouncer.textContent = message;
}

/* ============================================
   UTILITY FUNCTIONS
   ============================================ */

/**
 * Add animation class to element
 * @param {HTMLElement} element - Target element
 * @param {string} animationClass - Animation class name
 * @param {Function} callback - Callback after animation completes
 */
function animate(element, animationClass, callback) {
  element.classList.add(animationClass);

  const handleAnimationEnd = () => {
    element.classList.remove(animationClass);
    element.removeEventListener('animationend', handleAnimationEnd);
    if (callback) callback();
  };

  element.addEventListener('animationend', handleAnimationEnd);
}

/**
 * Shake element (for error feedback)
 * @param {HTMLElement} element - Target element
 */
function shakeElement(element) {
  animate(element, 'btn-shake');
}

/**
 * Pulse element (for attention)
 * @param {HTMLElement} element - Target element
 */
function pulseElement(element) {
  animate(element, 'btn-pulse');
}

/**
 * Smooth scroll to element
 * @param {HTMLElement|string} target - Target element or selector
 * @param {number} offset - Offset from top in pixels (default: 0)
 */
function smoothScrollTo(target, offset = 0) {
  const element = typeof target === 'string'
    ? document.querySelector(target)
    : target;

  if (!element) return;

  const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
  const offsetPosition = elementPosition - offset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  });
}

/**
 * Add loading state to button
 * @param {HTMLElement} button - Button element
 * @param {boolean} loading - Loading state
 */
function setButtonLoading(button, loading) {
  if (loading) {
    button.dataset.originalText = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<span class="spinner spinner-sm"></span>';
  } else {
    button.disabled = false;
    button.innerHTML = button.dataset.originalText || button.innerHTML;
    delete button.dataset.originalText;
  }
}

/**
 * Show/hide element with animation
 * @param {HTMLElement} element - Target element
 * @param {boolean} show - Show or hide
 * @param {string} animation - Animation type (fade, slide, scale)
 */
function toggleElement(element, show, animation = 'fade') {
  if (show) {
    element.style.display = 'block';
    // Force reflow
    element.offsetHeight;
    element.classList.add(`${animation}-in`);
  } else {
    element.classList.remove(`${animation}-in`);
    element.classList.add(`${animation}-out`);

    element.addEventListener('animationend', function handleAnimationEnd() {
      element.style.display = 'none';
      element.classList.remove(`${animation}-out`);
      element.removeEventListener('animationend', handleAnimationEnd);
    });
  }
}

/* ============================================
   INITIALIZATION
   ============================================ */

/**
 * Initialize all animation utilities
 */
function initAnimations() {
  // Initialize ripple effects
  initRippleEffects();

  // Initialize scroll animations
  initScrollAnimations();

  // Initialize staggered animations
  initStaggeredAnimations();

  // Announce initialization to screen readers
  announceToScreenReader('Page loaded and ready', 'polite');
}

// Auto-initialize on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnimations);
} else {
  initAnimations();
}

/* ============================================
   EXPORTS (for module systems)
   ============================================ */

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    // Ripple
    createRipple,
    initRippleEffects,

    // Toast
    showToast,
    toast,

    // Page transitions
    showPageTransition,
    hidePageTransition,
    navigateWithTransition,

    // Scroll animations
    initScrollAnimations,
    initStaggeredAnimations,

    // Success animations
    createSuccessCheckmark,
    showSuccessAnimation,
    createConfetti,

    // Skeletons
    createSkeleton,
    showSkeleton,
    hideSkeleton,

    // FAB
    createFAB,

    // Screen reader
    announceToScreenReader,

    // Utilities
    animate,
    shakeElement,
    pulseElement,
    smoothScrollTo,
    setButtonLoading,
    toggleElement,

    // Init
    initAnimations
  };
}
