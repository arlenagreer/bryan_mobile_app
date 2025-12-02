/**
 * Loading States & Skeletons Enhancement
 * Progressive loading utilities for the Contractor Match app
 *
 * Features:
 * - Progressive loading state management (skeleton → preview → complete)
 * - Content-aware skeleton generators
 * - Loading progress tracking
 * - Infinite scroll implementation
 * - Progressive image loading
 * - Loading overlays
 */

// ============================================
// Progressive Loading State Management
// ============================================

/**
 * Manages staged loading transitions (skeleton → preview → complete)
 * @param {HTMLElement} container - Container element
 * @param {Object} options - Configuration options
 */
function initStagedLoading(container, {
  onSkeletonStage = null,
  onPreviewStage = null,
  onCompleteStage = null,
  autoProgress = false,
  stageDurations = { skeleton: 500, preview: 1000 }
} = {}) {

  container.classList.add('staged-loading-container');

  // Create layers if they don't exist
  if (!container.querySelector('.skeleton-layer')) {
    const skeletonLayer = document.createElement('div');
    skeletonLayer.className = 'skeleton-layer';
    container.appendChild(skeletonLayer);
  }

  if (!container.querySelector('.preview-layer')) {
    const previewLayer = document.createElement('div');
    previewLayer.className = 'preview-layer';
    container.appendChild(previewLayer);
  }

  if (!container.querySelector('.content-layer')) {
    const contentLayer = document.createElement('div');
    contentLayer.className = 'content-layer';
    container.appendChild(contentLayer);
  }

  // Set initial stage
  setLoadingStage(container, 'skeleton');
  if (onSkeletonStage) onSkeletonStage();

  // Auto-progress through stages if enabled
  if (autoProgress) {
    setTimeout(() => {
      setLoadingStage(container, 'preview');
      if (onPreviewStage) onPreviewStage();

      setTimeout(() => {
        setLoadingStage(container, 'complete');
        if (onCompleteStage) onCompleteStage();
      }, stageDurations.preview);

    }, stageDurations.skeleton);
  }

  return {
    toSkeleton: () => setLoadingStage(container, 'skeleton'),
    toPreview: () => setLoadingStage(container, 'preview'),
    toComplete: () => setLoadingStage(container, 'complete'),
    getCurrentStage: () => {
      if (container.classList.contains('stage-skeleton')) return 'skeleton';
      if (container.classList.contains('stage-preview')) return 'preview';
      if (container.classList.contains('stage-complete')) return 'complete';
      return null;
    }
  };
}

/**
 * Set the current loading stage
 * @param {HTMLElement} container - Container element
 * @param {string} stage - Stage name: 'skeleton', 'preview', or 'complete'
 */
function setLoadingStage(container, stage) {
  container.classList.remove('stage-skeleton', 'stage-preview', 'stage-complete');
  container.classList.add(`stage-${stage}`);

  // Announce to screen readers
  const stageMessages = {
    skeleton: 'Loading content',
    preview: 'Content preview available',
    complete: 'Content fully loaded'
  };

  if (typeof announceToScreenReader === 'function') {
    announceToScreenReader(stageMessages[stage], 'polite');
  }
}

// ============================================
// Content-Aware Skeleton Generators
// ============================================

/**
 * Generate contractor card skeleton
 * @param {HTMLElement} container - Container to append skeleton
 * @param {number} count - Number of skeleton cards
 */
function showContractorCardSkeletons(container, count = 3) {
  container.innerHTML = '';
  container.classList.add('skeleton-container');

  for (let i = 0; i < count; i++) {
    const card = document.createElement('div');
    card.className = 'skeleton-contractor-card';
    card.innerHTML = `
      <div class="skeleton-contractor-card-header">
        <div class="skeleton skeleton-avatar-lg"></div>
        <div style="flex: 1;">
          <div class="skeleton skeleton-text" style="width: 60%; margin-bottom: 8px;"></div>
          <div class="skeleton skeleton-text skeleton-text-sm" style="width: 40%;"></div>
        </div>
        <div class="skeleton skeleton-badge"></div>
      </div>
      <div class="skeleton-contractor-card-services">
        <div class="skeleton skeleton-chip"></div>
        <div class="skeleton skeleton-chip"></div>
        <div class="skeleton skeleton-chip"></div>
      </div>
      <div class="skeleton-contractor-card-stats">
        <div class="skeleton skeleton-text skeleton-text-sm" style="width: 30%;"></div>
        <div class="skeleton skeleton-text skeleton-text-sm" style="width: 25%;"></div>
        <div class="skeleton skeleton-text skeleton-text-sm" style="width: 35%;"></div>
      </div>
      <div class="skeleton-contractor-card-actions">
        <div class="skeleton skeleton-button"></div>
        <div class="skeleton skeleton-button"></div>
      </div>
    `;
    container.appendChild(card);
  }
}

/**
 * Generate job posting card skeleton
 * @param {HTMLElement} container - Container to append skeleton
 * @param {number} count - Number of skeleton cards
 */
function showJobPostingSkeletons(container, count = 3) {
  container.innerHTML = '';
  container.classList.add('skeleton-container');

  for (let i = 0; i < count; i++) {
    const card = document.createElement('div');
    card.className = 'skeleton-job-card';
    card.innerHTML = `
      <div class="skeleton-job-card-header">
        <div class="skeleton skeleton-text" style="width: 70%; margin-bottom: 8px;"></div>
        <div class="skeleton skeleton-text skeleton-text-sm" style="width: 40%;"></div>
      </div>
      <div class="skeleton skeleton-text" style="width: 100%; margin-bottom: 8px;"></div>
      <div class="skeleton skeleton-text" style="width: 85%;"></div>
      <div class="skeleton-job-card-tags">
        <div class="skeleton skeleton-chip"></div>
        <div class="skeleton skeleton-chip"></div>
      </div>
      <div class="skeleton-job-card-footer">
        <div class="skeleton skeleton-text skeleton-text-sm" style="width: 30%;"></div>
        <div class="skeleton skeleton-button-sm"></div>
      </div>
    `;
    container.appendChild(card);
  }
}

/**
 * Generate message thread skeleton
 * @param {HTMLElement} container - Container to append skeleton
 * @param {number} count - Number of skeleton messages
 */
function showMessageThreadSkeletons(container, count = 5) {
  container.innerHTML = '';
  container.classList.add('skeleton-container');

  for (let i = 0; i < count; i++) {
    const message = document.createElement('div');
    const isSent = i % 3 === 0; // Alternate between sent and received
    message.className = `skeleton-message ${isSent ? 'skeleton-message-sent' : 'skeleton-message-received'}`;
    message.innerHTML = `
      ${!isSent ? '<div class="skeleton skeleton-avatar"></div>' : ''}
      <div class="skeleton-message-bubble">
        <div class="skeleton skeleton-text" style="width: 90%; margin-bottom: 6px;"></div>
        <div class="skeleton skeleton-text" style="width: 70%;"></div>
        <div class="skeleton skeleton-text skeleton-text-sm" style="width: 30%; margin-top: 8px;"></div>
      </div>
      ${isSent ? '<div class="skeleton skeleton-avatar"></div>' : ''}
    `;
    container.appendChild(message);
  }
}

/**
 * Generate search result skeleton
 * @param {HTMLElement} container - Container to append skeleton
 * @param {number} count - Number of skeleton results
 */
function showSearchResultSkeletons(container, count = 5) {
  container.innerHTML = '';
  container.classList.add('skeleton-container');

  for (let i = 0; i < count; i++) {
    const result = document.createElement('div');
    result.className = 'skeleton-search-result';
    result.innerHTML = `
      <div class="skeleton skeleton-thumbnail"></div>
      <div style="flex: 1;">
        <div class="skeleton skeleton-text" style="width: 75%; margin-bottom: 8px;"></div>
        <div class="skeleton skeleton-text skeleton-text-sm" style="width: 100%; margin-bottom: 6px;"></div>
        <div class="skeleton skeleton-text skeleton-text-sm" style="width: 90%;"></div>
      </div>
    `;
    container.appendChild(result);
  }
}

/**
 * Generate profile header skeleton
 * @param {HTMLElement} container - Container to append skeleton
 */
function showProfileHeaderSkeleton(container) {
  container.innerHTML = '';
  container.classList.add('skeleton-container');

  const header = document.createElement('div');
  header.className = 'skeleton-profile-header';
  header.innerHTML = `
    <div class="skeleton skeleton-avatar-xl"></div>
    <div class="skeleton skeleton-text" style="width: 40%; margin: 16px auto 8px;"></div>
    <div class="skeleton skeleton-text skeleton-text-sm" style="width: 30%; margin: 0 auto 16px;"></div>
    <div style="display: flex; gap: 12px; justify-content: center;">
      <div class="skeleton skeleton-button"></div>
      <div class="skeleton skeleton-button"></div>
    </div>
  `;
  container.appendChild(header);
}

/**
 * Generate dashboard widget skeleton
 * @param {HTMLElement} container - Container to append skeleton
 * @param {string} type - Widget type: 'stats', 'chart', 'list'
 */
function showDashboardWidgetSkeleton(container, type = 'stats') {
  container.innerHTML = '';
  container.classList.add('skeleton-container');

  const widget = document.createElement('div');
  widget.className = 'skeleton-dashboard-widget';

  if (type === 'stats') {
    widget.innerHTML = `
      <div class="skeleton skeleton-text" style="width: 50%; margin-bottom: 16px;"></div>
      <div style="display: flex; gap: 16px;">
        <div class="skeleton-stat-card">
          <div class="skeleton skeleton-text skeleton-text-sm" style="width: 60%; margin-bottom: 8px;"></div>
          <div class="skeleton skeleton-text" style="width: 40%;"></div>
        </div>
        <div class="skeleton-stat-card">
          <div class="skeleton skeleton-text skeleton-text-sm" style="width: 60%; margin-bottom: 8px;"></div>
          <div class="skeleton skeleton-text" style="width: 40%;"></div>
        </div>
      </div>
    `;
  } else if (type === 'chart') {
    widget.innerHTML = `
      <div class="skeleton skeleton-text" style="width: 50%; margin-bottom: 16px;"></div>
      <div class="skeleton-chart"></div>
    `;
  } else if (type === 'list') {
    widget.innerHTML = `
      <div class="skeleton skeleton-text" style="width: 50%; margin-bottom: 16px;"></div>
      ${Array(4).fill(0).map(() => `
        <div style="display: flex; gap: 12px; margin-bottom: 12px;">
          <div class="skeleton skeleton-circle"></div>
          <div style="flex: 1;">
            <div class="skeleton skeleton-text" style="width: 70%; margin-bottom: 6px;"></div>
            <div class="skeleton skeleton-text skeleton-text-sm" style="width: 50%;"></div>
          </div>
        </div>
      `).join('')}
    `;
  }

  container.appendChild(widget);
}

// ============================================
// Loading Progress Management
// ============================================

/**
 * Show linear progress indicator
 * @param {HTMLElement} container - Container element
 * @param {number} progress - Progress percentage (0-100)
 * @param {Object} options - Configuration options
 */
function showLinearProgress(container, progress = null, {
  color = 'primary',
  height = 4,
  indeterminate = false,
  showPercentage = false
} = {}) {

  let progressBar = container.querySelector('.linear-progress');

  if (!progressBar) {
    progressBar = document.createElement('div');
    progressBar.className = 'linear-progress';
    if (indeterminate) progressBar.classList.add('linear-progress-indeterminate');
    progressBar.style.height = `${height}px`;
    progressBar.setAttribute('role', 'progressbar');

    const bar = document.createElement('div');
    bar.className = 'linear-progress-bar';
    if (color !== 'primary') bar.style.background = `var(--${color})`;
    progressBar.appendChild(bar);

    container.appendChild(progressBar);
  }

  const bar = progressBar.querySelector('.linear-progress-bar');

  if (!indeterminate && progress !== null) {
    progressBar.setAttribute('aria-valuenow', progress);
    progressBar.setAttribute('aria-valuemin', '0');
    progressBar.setAttribute('aria-valuemax', '100');
    bar.style.width = `${progress}%`;

    if (showPercentage) {
      let percentageText = progressBar.querySelector('.progress-percentage');
      if (!percentageText) {
        percentageText = document.createElement('span');
        percentageText.className = 'progress-percentage';
        progressBar.appendChild(percentageText);
      }
      percentageText.textContent = `${Math.round(progress)}%`;
    }
  }

  return {
    update: (newProgress) => {
      bar.style.width = `${newProgress}%`;
      progressBar.setAttribute('aria-valuenow', newProgress);
      if (showPercentage) {
        progressBar.querySelector('.progress-percentage').textContent = `${Math.round(newProgress)}%`;
      }
    },
    remove: () => progressBar.remove()
  };
}

/**
 * Show circular progress indicator
 * @param {HTMLElement} container - Container element
 * @param {number} progress - Progress percentage (0-100)
 * @param {Object} options - Configuration options
 */
function showCircularProgress(container, progress = null, {
  size = 48,
  strokeWidth = 4,
  color = 'primary',
  indeterminate = false
} = {}) {

  let progressCircle = container.querySelector('.circular-progress');

  if (!progressCircle) {
    progressCircle = document.createElement('div');
    progressCircle.className = 'circular-progress';
    if (indeterminate) progressCircle.classList.add('circular-progress-indeterminate');
    progressCircle.style.width = `${size}px`;
    progressCircle.style.height = `${size}px`;
    progressCircle.setAttribute('role', 'progressbar');

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 50 50');

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '25');
    circle.setAttribute('cy', '25');
    circle.setAttribute('r', String(25 - strokeWidth / 2));
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke-width', String(strokeWidth));
    circle.setAttribute('stroke', `var(--${color})`);

    if (!indeterminate) {
      const circumference = 2 * Math.PI * (25 - strokeWidth / 2);
      circle.style.strokeDasharray = String(circumference);
      circle.style.strokeDashoffset = String(circumference);
      circle.dataset.circumference = String(circumference);
    }

    svg.appendChild(circle);
    progressCircle.appendChild(svg);
    container.appendChild(progressCircle);
  }

  const circle = progressCircle.querySelector('circle');

  if (!indeterminate && progress !== null) {
    const circumference = parseFloat(circle.dataset.circumference);
    const offset = circumference - (progress / 100) * circumference;
    circle.style.strokeDashoffset = String(offset);
    progressCircle.setAttribute('aria-valuenow', progress);
    progressCircle.setAttribute('aria-valuemin', '0');
    progressCircle.setAttribute('aria-valuemax', '100');
  }

  return {
    update: (newProgress) => {
      const circumference = parseFloat(circle.dataset.circumference);
      const offset = circumference - (newProgress / 100) * circumference;
      circle.style.strokeDashoffset = String(offset);
      progressCircle.setAttribute('aria-valuenow', newProgress);
    },
    remove: () => progressCircle.remove()
  };
}

// ============================================
// Infinite Scroll & Load More
// ============================================

/**
 * Initialize infinite scroll
 * @param {HTMLElement} container - Scrollable container
 * @param {Function} onLoadMore - Callback when more content needed
 * @param {Object} options - Configuration options
 */
function initInfiniteScroll(container, onLoadMore, {
  threshold = 200,
  debounceMs = 300,
  hasMore = true
} = {}) {

  let isLoading = false;
  let scrollTimeout = null;

  const loadMoreIndicator = document.createElement('div');
  loadMoreIndicator.className = 'infinite-scroll-indicator';
  loadMoreIndicator.innerHTML = '<div class="spinner"></div><p>Loading more...</p>';
  loadMoreIndicator.style.display = 'none';
  container.appendChild(loadMoreIndicator);

  const handleScroll = () => {
    if (!hasMore || isLoading) return;

    const scrollTop = container.scrollTop;
    const scrollHeight = container.scrollHeight;
    const clientHeight = container.clientHeight;

    if (scrollHeight - scrollTop - clientHeight < threshold) {
      isLoading = true;
      loadMoreIndicator.style.display = 'flex';

      onLoadMore()
        .then(() => {
          isLoading = false;
          loadMoreIndicator.style.display = 'none';
        })
        .catch((error) => {
          isLoading = false;
          loadMoreIndicator.style.display = 'none';
          console.error('Failed to load more:', error);
        });
    }
  };

  const debouncedScroll = () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(handleScroll, debounceMs);
  };

  container.addEventListener('scroll', debouncedScroll);

  return {
    setHasMore: (value) => { hasMore = value; },
    destroy: () => {
      container.removeEventListener('scroll', debouncedScroll);
      loadMoreIndicator.remove();
    }
  };
}

/**
 * Show load more button
 * @param {HTMLElement} container - Container element
 * @param {Function} onLoadMore - Callback when button clicked
 * @param {Object} options - Configuration options
 */
function showLoadMoreButton(container, onLoadMore, {
  text = 'Load More',
  loadingText = 'Loading...',
  className = 'load-more-btn'
} = {}) {

  let loadMoreBtn = container.querySelector('.load-more-btn');

  if (!loadMoreBtn) {
    loadMoreBtn = document.createElement('button');
    loadMoreBtn.className = `${className} ripple-container`;
    loadMoreBtn.textContent = text;
    container.appendChild(loadMoreBtn);
  }

  loadMoreBtn.onclick = async () => {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = loadingText;

    try {
      await onLoadMore();
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = text;
    } catch (error) {
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = 'Retry';
      console.error('Failed to load more:', error);
    }
  };

  return {
    hide: () => { loadMoreBtn.style.display = 'none'; },
    show: () => { loadMoreBtn.style.display = 'block'; },
    remove: () => loadMoreBtn.remove()
  };
}

// ============================================
// Progressive Image Loading
// ============================================

/**
 * Load image progressively with low-quality placeholder
 * @param {HTMLImageElement} img - Image element
 * @param {string} lowQualitySrc - Low quality placeholder image URL
 * @param {string} highQualitySrc - High quality image URL
 */
function loadProgressiveImage(img, lowQualitySrc, highQualitySrc) {
  const container = img.parentElement;

  if (!container.classList.contains('progressive-image')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'progressive-image';
    img.parentNode.insertBefore(wrapper, img);
    wrapper.appendChild(img);
  }

  // Load low quality placeholder first
  const placeholder = new Image();
  placeholder.className = 'progressive-image-placeholder';
  placeholder.src = lowQualitySrc;

  placeholder.onload = () => {
    container.appendChild(placeholder);
  };

  // Load high quality image
  const fullImage = new Image();
  fullImage.className = 'progressive-image-full';
  fullImage.src = highQualitySrc;

  fullImage.onload = () => {
    img.src = highQualitySrc;
    img.classList.add('progressive-image-full');
    container.classList.add('loaded');

    // Remove placeholder after transition
    setTimeout(() => {
      if (placeholder.parentNode) {
        placeholder.remove();
      }
    }, 300);
  };
}

/**
 * Initialize lazy loading for images
 * @param {string} selector - CSS selector for images to lazy load
 * @param {Object} options - Configuration options
 */
function initLazyImages(selector = 'img[data-src]', {
  rootMargin = '50px',
  threshold = 0.01
} = {}) {

  const images = document.querySelectorAll(selector);

  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        const src = img.dataset.src;

        if (src) {
          img.src = src;
          img.removeAttribute('data-src');
          img.classList.add('lazy-loaded');
          imageObserver.unobserve(img);
        }
      }
    });
  }, { rootMargin, threshold });

  images.forEach(img => imageObserver.observe(img));

  return {
    observe: (img) => imageObserver.observe(img),
    disconnect: () => imageObserver.disconnect()
  };
}

// ============================================
// Loading Overlays
// ============================================

/**
 * Show full-screen loading overlay
 * @param {Object} options - Configuration options
 */
function showLoadingOverlay({
  message = 'Loading...',
  spinner = true,
  dismissible = false
} = {}) {

  let overlay = document.querySelector('.loading-overlay');

  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.setAttribute('role', 'alert');
    overlay.setAttribute('aria-live', 'assertive');
    overlay.setAttribute('aria-busy', 'true');

    overlay.innerHTML = `
      <div class="loading-overlay-content">
        ${spinner ? '<div class="spinner spinner-lg"></div>' : ''}
        <p class="loading-overlay-message">${message}</p>
      </div>
    `;

    if (dismissible) {
      const closeBtn = document.createElement('button');
      closeBtn.className = 'loading-overlay-close';
      closeBtn.setAttribute('aria-label', 'Close loading overlay');
      closeBtn.innerHTML = '×';
      closeBtn.onclick = () => hideLoadingOverlay();
      overlay.appendChild(closeBtn);
    }

    document.body.appendChild(overlay);

    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    if (typeof announceToScreenReader === 'function') {
      announceToScreenReader(message, 'assertive');
    }
  } else {
    // Update existing overlay message
    const messageEl = overlay.querySelector('.loading-overlay-message');
    if (messageEl) messageEl.textContent = message;
  }

  return overlay;
}

/**
 * Hide full-screen loading overlay
 */
function hideLoadingOverlay() {
  const overlay = document.querySelector('.loading-overlay');

  if (overlay) {
    overlay.classList.add('removing');

    setTimeout(() => {
      overlay.remove();
      document.body.style.overflow = '';

      if (typeof announceToScreenReader === 'function') {
        announceToScreenReader('Loading complete', 'polite');
      }
    }, 200);
  }
}

/**
 * Show inline loading indicator
 * @param {HTMLElement} container - Container element
 * @param {Object} options - Configuration options
 */
function showInlineLoading(container, {
  message = 'Loading...',
  size = 'md',
  position = 'center'
} = {}) {

  let indicator = container.querySelector('.inline-loading');

  if (!indicator) {
    indicator = document.createElement('div');
    indicator.className = `inline-loading inline-loading-${position}`;
    indicator.setAttribute('role', 'status');
    indicator.setAttribute('aria-live', 'polite');

    indicator.innerHTML = `
      <div class="spinner spinner-${size}"></div>
      <span class="inline-loading-message">${message}</span>
    `;

    container.appendChild(indicator);
  }

  return {
    updateMessage: (newMessage) => {
      const messageEl = indicator.querySelector('.inline-loading-message');
      if (messageEl) messageEl.textContent = newMessage;
    },
    remove: () => indicator.remove()
  };
}

// ============================================
// Partial Loading States
// ============================================

/**
 * Show partial list with staggered fade-in
 * @param {HTMLElement} container - Container element
 * @param {Array} items - Initial items to display
 * @param {Function} renderItem - Function to render each item
 */
function showPartialList(container, items, renderItem) {
  container.innerHTML = '';
  container.classList.add('partial-list');

  items.forEach((item, index) => {
    const itemEl = document.createElement('div');
    itemEl.className = 'partial-list-item';
    itemEl.style.animationDelay = `${index * 50}ms`;
    itemEl.innerHTML = renderItem(item);
    container.appendChild(itemEl);
  });
}

/**
 * Append items to partial list with staggered animation
 * @param {HTMLElement} container - Container element
 * @param {Array} items - Items to append
 * @param {Function} renderItem - Function to render each item
 */
function appendToPartialList(container, items, renderItem) {
  const existingItems = container.querySelectorAll('.partial-list-item');
  const startIndex = existingItems.length;

  items.forEach((item, index) => {
    const itemEl = document.createElement('div');
    itemEl.className = 'partial-list-item';
    itemEl.style.animationDelay = `${index * 50}ms`;
    itemEl.innerHTML = renderItem(item);
    container.appendChild(itemEl);
  });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Debounce function for performance optimization
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function for performance optimization
 * @param {Function} func - Function to throttle
 * @param {number} limit - Limit in milliseconds
 */
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// ============================================
// Auto-Initialization
// ============================================

// Initialize lazy images on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initLazyImages();
  });
} else {
  initLazyImages();
}

// ============================================
// Module Exports
// ============================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    // Progressive loading
    initStagedLoading,
    setLoadingStage,

    // Skeleton generators
    showContractorCardSkeletons,
    showJobPostingSkeletons,
    showMessageThreadSkeletons,
    showSearchResultSkeletons,
    showProfileHeaderSkeleton,
    showDashboardWidgetSkeleton,

    // Progress indicators
    showLinearProgress,
    showCircularProgress,

    // Infinite scroll
    initInfiniteScroll,
    showLoadMoreButton,

    // Progressive images
    loadProgressiveImage,
    initLazyImages,

    // Overlays
    showLoadingOverlay,
    hideLoadingOverlay,
    showInlineLoading,

    // Partial loading
    showPartialList,
    appendToPartialList,

    // Utilities
    debounce,
    throttle
  };
}
