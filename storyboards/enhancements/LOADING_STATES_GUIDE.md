# Loading States & Skeletons Integration Guide

Comprehensive guide for implementing progressive loading states, content-aware skeletons, and loading indicators in the Contractor Match app.

## Table of Contents
1. [Quick Start](#quick-start)
2. [CSS Class Reference](#css-class-reference)
3. [JavaScript Function Reference](#javascript-function-reference)
4. [Screen-by-Screen Integration](#screen-by-screen-integration)
5. [Best Practices](#best-practices)
6. [Performance Optimization](#performance-optimization)
7. [Testing Checklist](#testing-checklist)

---

## Quick Start

### Include Files
```html
<!-- CSS -->
<link rel="stylesheet" href="loading-states.css">

<!-- JavaScript (load after animations.js) -->
<script src="animations.js"></script>
<script src="loading-states.js"></script>
```

### Basic Usage

**Progressive Loading (3 stages)**:
```javascript
// Initialize staged loading
const loader = initStagedLoading(container, {
  onSkeletonStage: () => console.log('Showing skeleton'),
  onPreviewStage: () => console.log('Showing preview'),
  onCompleteStage: () => console.log('Content loaded')
});

// Manual stage control
loader.toSkeleton();  // Show skeleton
loader.toPreview();   // Show preview
loader.toComplete();  // Show complete content
```

**Content-Aware Skeletons**:
```javascript
// Show contractor card skeletons
showContractorCardSkeletons(container, 3);

// Show job posting skeletons
showJobPostingSkeletons(container, 5);

// Show message thread skeletons
showMessageThreadSkeletons(container, 8);
```

**Loading Indicators**:
```javascript
// Linear progress
const progress = showLinearProgress(container, 45, {
  color: 'primary',
  showPercentage: true
});

// Circular progress
const circleProgress = showCircularProgress(container, 60, {
  size: 48,
  strokeWidth: 4
});

// Infinite scroll
initInfiniteScroll(container, async () => {
  // Load more data
  const moreData = await fetchMoreData();
  appendItems(moreData);
});
```

---

## CSS Class Reference

### Progressive Skeleton Patterns

**Basic Skeleton Elements**:
```css
.skeleton                    /* Base skeleton element */
.skeleton-text               /* Text line skeleton */
.skeleton-text-sm            /* Small text skeleton */
.skeleton-circle             /* Circular skeleton (avatar) */
.skeleton-avatar             /* Standard avatar (40px) */
.skeleton-avatar-lg          /* Large avatar (60px) */
.skeleton-avatar-xl          /* Extra large avatar (100px) */
.skeleton-chip               /* Chip/tag skeleton */
.skeleton-badge              /* Badge skeleton */
.skeleton-button             /* Button skeleton */
.skeleton-button-sm          /* Small button skeleton */
.skeleton-card               /* Card skeleton */
.skeleton-thumbnail          /* Thumbnail skeleton */
```

**Enhanced Shimmer Effects**:
```css
.skeleton-multi-shimmer      /* Multi-wave shimmer effect */
.skeleton-pulse              /* Pulse alternative to shimmer */
```

**Content-Aware Skeletons**:
```css
.skeleton-contractor-card    /* Contractor card skeleton */
.skeleton-job-card           /* Job posting card skeleton */
.skeleton-message            /* Message skeleton */
.skeleton-message-sent       /* Sent message skeleton */
.skeleton-message-received   /* Received message skeleton */
.skeleton-search-result      /* Search result skeleton */
.skeleton-profile-header     /* Profile header skeleton */
.skeleton-dashboard-widget   /* Dashboard widget skeleton */
.skeleton-stat-card          /* Statistics card skeleton */
.skeleton-chart              /* Chart skeleton */
```

**Loading Progress**:
```css
.linear-progress             /* Linear progress bar */
.linear-progress-indeterminate  /* Indeterminate linear progress */
.circular-progress           /* Circular progress indicator */
.circular-progress-indeterminate  /* Indeterminate circular progress */
.progress-percentage         /* Progress percentage text */
```

**Staged Loading**:
```css
.staged-loading-container    /* Container for staged loading */
.stage-skeleton              /* Skeleton stage active */
.stage-preview               /* Preview stage active */
.stage-complete              /* Complete stage active */
.skeleton-layer              /* Skeleton layer */
.preview-layer               /* Preview layer */
.content-layer               /* Content layer */
```

**Progressive Images**:
```css
.progressive-image           /* Progressive image container */
.progressive-image-placeholder  /* Low-quality placeholder */
.progressive-image-full      /* Full-quality image */
```

**Loading Overlays**:
```css
.loading-overlay             /* Full-screen loading overlay */
.loading-overlay-content     /* Overlay content */
.loading-overlay-message     /* Overlay message text */
.inline-loading              /* Inline loading indicator */
.inline-loading-center       /* Centered inline loading */
```

**Partial Loading**:
```css
.partial-list                /* List with staggered loading */
.partial-list-item           /* Individual list item */
```

---

## JavaScript Function Reference

### Progressive Loading Management

**`initStagedLoading(container, options)`**
Initialize 3-stage progressive loading (skeleton → preview → complete).

```javascript
const loader = initStagedLoading(document.getElementById('content'), {
  onSkeletonStage: () => console.log('Skeleton shown'),
  onPreviewStage: () => console.log('Preview shown'),
  onCompleteStage: () => console.log('Content loaded'),
  autoProgress: false,
  stageDurations: { skeleton: 500, preview: 1000 }
});

// Returns object with methods:
loader.toSkeleton();       // Transition to skeleton
loader.toPreview();        // Transition to preview
loader.toComplete();       // Transition to complete
loader.getCurrentStage();  // Get current stage name
```

**`setLoadingStage(container, stage)`**
Manually set loading stage.

```javascript
setLoadingStage(container, 'skeleton');  // skeleton | preview | complete
```

### Content-Aware Skeleton Generators

**`showContractorCardSkeletons(container, count)`**
Generate contractor card skeletons.

```javascript
showContractorCardSkeletons(document.getElementById('results'), 3);
```

**`showJobPostingSkeletons(container, count)`**
Generate job posting card skeletons.

```javascript
showJobPostingSkeletons(document.getElementById('jobs'), 5);
```

**`showMessageThreadSkeletons(container, count)`**
Generate message thread skeletons with alternating sent/received.

```javascript
showMessageThreadSkeletons(document.getElementById('messages'), 8);
```

**`showSearchResultSkeletons(container, count)`**
Generate search result skeletons.

```javascript
showSearchResultSkeletons(document.getElementById('search-results'), 5);
```

**`showProfileHeaderSkeleton(container)`**
Generate profile header skeleton.

```javascript
showProfileHeaderSkeleton(document.getElementById('profile-header'));
```

**`showDashboardWidgetSkeleton(container, type)`**
Generate dashboard widget skeleton.

```javascript
showDashboardWidgetSkeleton(container, 'stats');   // stats | chart | list
showDashboardWidgetSkeleton(container, 'chart');
showDashboardWidgetSkeleton(container, 'list');
```

### Loading Progress Indicators

**`showLinearProgress(container, progress, options)`**
Display linear progress bar.

```javascript
const progress = showLinearProgress(container, 45, {
  color: 'primary',        // primary | accent | success | warning
  height: 4,               // Height in pixels
  indeterminate: false,    // Indeterminate animation
  showPercentage: true     // Show percentage text
});

// Returns object with methods:
progress.update(75);       // Update progress to 75%
progress.remove();         // Remove progress bar
```

**`showCircularProgress(container, progress, options)`**
Display circular progress indicator.

```javascript
const circleProgress = showCircularProgress(container, 60, {
  size: 48,                // Diameter in pixels
  strokeWidth: 4,          // Stroke width in pixels
  color: 'primary',        // Color variable
  indeterminate: false     // Indeterminate animation
});

// Returns object with methods:
circleProgress.update(85); // Update progress to 85%
circleProgress.remove();   // Remove indicator
```

### Infinite Scroll & Load More

**`initInfiniteScroll(container, onLoadMore, options)`**
Initialize infinite scroll for container.

```javascript
const infiniteScroll = initInfiniteScroll(container, async () => {
  const moreData = await fetchMoreData();
  appendItems(moreData);
}, {
  threshold: 200,          // Pixels from bottom to trigger
  debounceMs: 300,         // Debounce scroll events
  hasMore: true            // Whether more content available
});

// Returns object with methods:
infiniteScroll.setHasMore(false);  // Set hasMore flag
infiniteScroll.destroy();          // Remove scroll listener
```

**`showLoadMoreButton(container, onLoadMore, options)`**
Display "Load More" button.

```javascript
const loadMoreBtn = showLoadMoreButton(container, async () => {
  const moreData = await fetchMoreData();
  appendItems(moreData);
}, {
  text: 'Load More',
  loadingText: 'Loading...',
  className: 'load-more-btn'
});

// Returns object with methods:
loadMoreBtn.hide();        // Hide button
loadMoreBtn.show();        // Show button
loadMoreBtn.remove();      // Remove button
```

### Progressive Image Loading

**`loadProgressiveImage(img, lowQualitySrc, highQualitySrc)`**
Load image with low-quality placeholder first.

```javascript
const img = document.getElementById('hero-image');
loadProgressiveImage(
  img,
  'images/placeholder-low.jpg',
  'images/hero-high.jpg'
);
```

**`initLazyImages(selector, options)`**
Initialize lazy loading for images with data-src attribute.

```javascript
const lazyLoader = initLazyImages('img[data-src]', {
  rootMargin: '50px',      // Load 50px before viewport
  threshold: 0.01          // Trigger at 1% visibility
});

// HTML usage:
// <img data-src="image.jpg" alt="Description" />

// Returns object with methods:
lazyLoader.observe(newImg);    // Observe new image
lazyLoader.disconnect();       // Stop observing all
```

### Loading Overlays

**`showLoadingOverlay(options)`**
Display full-screen loading overlay.

```javascript
showLoadingOverlay({
  message: 'Processing payment...',
  spinner: true,
  dismissible: false
});
```

**`hideLoadingOverlay()`**
Hide full-screen loading overlay.

```javascript
hideLoadingOverlay();
```

**`showInlineLoading(container, options)`**
Display inline loading indicator within container.

```javascript
const inlineLoader = showInlineLoading(container, {
  message: 'Loading data...',
  size: 'md',              // sm | md | lg
  position: 'center'       // center | left | right
});

// Returns object with methods:
inlineLoader.updateMessage('Almost done...');
inlineLoader.remove();
```

### Partial Loading States

**`showPartialList(container, items, renderItem)`**
Display partial list with staggered fade-in animation.

```javascript
showPartialList(container, initialItems, (item) => `
  <div class="list-item">
    <h3>${item.title}</h3>
    <p>${item.description}</p>
  </div>
`);
```

**`appendToPartialList(container, items, renderItem)`**
Append items to partial list with staggered animation.

```javascript
appendToPartialList(container, newItems, (item) => `
  <div class="list-item">
    <h3>${item.title}</h3>
    <p>${item.description}</p>
  </div>
`);
```

### Utility Functions

**`debounce(func, wait)`**
Debounce function for performance optimization.

```javascript
const debouncedSearch = debounce((query) => {
  performSearch(query);
}, 300);

searchInput.addEventListener('input', (e) => {
  debouncedSearch(e.target.value);
});
```

**`throttle(func, limit)`**
Throttle function for performance optimization.

```javascript
const throttledScroll = throttle(() => {
  updateScrollPosition();
}, 100);

window.addEventListener('scroll', throttledScroll);
```

---

## Screen-by-Screen Integration

### 1. Splash Screen

**No loading states needed** - static content.

### 2. Permissions Screen

**No loading states needed** - static permissions prompts.

### 3. Camera Capture

**Loading State**: Camera initialization

```javascript
// Show loading while initializing camera
const cameraContainer = document.getElementById('camera-view');

showInlineLoading(cameraContainer, {
  message: 'Initializing camera...',
  size: 'lg'
});

// Initialize camera
initCamera()
  .then(() => {
    const loader = cameraContainer.querySelector('.inline-loading');
    if (loader) loader.remove();
  })
  .catch(error => {
    hideInlineLoading();
    showErrorPage({
      icon: '📷',
      title: 'Camera Error',
      message: 'Unable to access camera. Please check permissions.',
      actionText: 'Retry',
      onAction: () => location.reload()
    });
  });
```

### 4. Scanning Screen

**Progressive Loading**: OCR → Enrich → Match

```javascript
const scanningContainer = document.getElementById('scanning-content');

// Initialize staged loading
const scanLoader = initStagedLoading(scanningContainer, {
  onSkeletonStage: () => {
    showInlineLoading(scanningContainer, {
      message: 'Reading image...',
      size: 'lg'
    });
  },
  onPreviewStage: () => {
    const loader = scanningContainer.querySelector('.inline-loading');
    if (loader) {
      loader.querySelector('.inline-loading-message').textContent = 'Enriching data...';
    }
  },
  onCompleteStage: () => {
    const loader = scanningContainer.querySelector('.inline-loading');
    if (loader) {
      loader.querySelector('.inline-loading-message').textContent = 'Finding matches...';
    }

    // Navigate to results after brief delay
    setTimeout(() => navigateTo('parse-review'), 1000);
  }
});

// Simulate scanning progress
let progress = 0;
const progressBar = showLinearProgress(scanningContainer, 0, {
  showPercentage: true,
  color: 'primary'
});

const progressInterval = setInterval(() => {
  progress += 10;
  progressBar.update(progress);

  if (progress >= 33 && scanLoader.getCurrentStage() === 'skeleton') {
    scanLoader.toPreview();
  }
  if (progress >= 66 && scanLoader.getCurrentStage() === 'preview') {
    scanLoader.toComplete();
  }
  if (progress >= 100) {
    clearInterval(progressInterval);
  }
}, 300);
```

### 5. Parse Review Screen

**Skeleton Loading**: Field list skeleton while data loads

```javascript
const fieldsContainer = document.getElementById('parsed-fields');

// Show skeleton while loading
const fieldSkeleton = `
  <div class="skeleton-list-item" style="margin-bottom: 12px;">
    <div class="skeleton skeleton-text" style="width: 30%; margin-bottom: 6px;"></div>
    <div class="skeleton skeleton-text" style="width: 60%;"></div>
  </div>
`;

fieldsContainer.innerHTML = Array(5).fill(fieldSkeleton).join('');

// Load parsed data
fetchParsedData()
  .then(data => {
    // Show partial list with staggered animation
    showPartialList(fieldsContainer, data.fields, (field) => `
      <div class="field-item">
        <label>${field.label}</label>
        <input type="text" value="${field.value}" />
        <span class="confidence-chip">${(field.confidence * 100).toFixed(0)}%</span>
      </div>
    `);
  })
  .catch(error => {
    showErrorBanner({
      type: 'error',
      title: 'Failed to load parsed data',
      message: error.message,
      dismissible: true
    });
  });
```

### 6. Contractor Profile Screen

**Progressive Loading**: Profile header → Services → Reviews

```javascript
const profileContainer = document.getElementById('profile-content');

// Initialize staged loading
const profileLoader = initStagedLoading(profileContainer);

// Stage 1: Show profile header skeleton
profileLoader.toSkeleton();
showProfileHeaderSkeleton(profileContainer.querySelector('.skeleton-layer'));

// Fetch profile data
fetchContractorProfile(contractorId)
  .then(async profile => {
    // Stage 2: Show preview with basic info
    profileLoader.toPreview();
    const previewLayer = profileContainer.querySelector('.preview-layer');
    previewLayer.innerHTML = `
      <div class="profile-header" style="filter: blur(8px);">
        <img src="${profile.avatar}" alt="${profile.name}" />
        <h1>${profile.name}</h1>
        <p>${profile.tagline}</p>
      </div>
    `;

    // Load full data
    const fullData = await fetchFullProfile(contractorId);

    // Stage 3: Show complete content
    profileLoader.toComplete();
    const contentLayer = profileContainer.querySelector('.content-layer');
    contentLayer.innerHTML = `
      <div class="profile-header">
        <img src="${fullData.avatar}" alt="${fullData.name}" />
        <h1>${fullData.name}</h1>
        <p>${fullData.tagline}</p>
        <div class="services">
          ${fullData.services.map(s => `<span class="chip">${s}</span>`).join('')}
        </div>
        <div class="reviews">
          ${fullData.reviews.map(renderReview).join('')}
        </div>
      </div>
    `;
  });
```

### 7. Home Feed Screen

**Content-Aware Skeletons**: Multiple content types

```javascript
const feedContainer = document.getElementById('home-feed');

// Show mixed content skeletons
feedContainer.innerHTML = `
  <div class="feed-section">
    <h2>Post a Job</h2>
    <div class="skeleton skeleton-card"></div>
  </div>
  <div class="feed-section">
    <h2>Nearby Contractors</h2>
    <div id="nearby-contractors-skeleton"></div>
  </div>
  <div class="feed-section">
    <h2>My Captures</h2>
    <div id="my-captures-skeleton"></div>
  </div>
`;

// Show contractor card skeletons
showContractorCardSkeletons(
  document.getElementById('nearby-contractors-skeleton'),
  3
);

// Show search result skeletons for captures
showSearchResultSkeletons(
  document.getElementById('my-captures-skeleton'),
  2
);

// Load feed data
Promise.all([
  fetchNearbyContractors(),
  fetchMyCaptures()
]).then(([contractors, captures]) => {
  // Render actual content with staggered animation
  renderNearbyContractors(contractors);
  renderMyCaptures(captures);
});
```

### 8. Post Job Wizard

**Step Progress**: Linear progress bar

```javascript
const wizardContainer = document.getElementById('wizard-container');
const totalSteps = 5;
let currentStep = 1;

// Show progress bar
const wizardProgress = showLinearProgress(wizardContainer, 20, {
  color: 'primary',
  showPercentage: false
});

// Update progress on step change
function goToStep(step) {
  currentStep = step;
  const progress = (step / totalSteps) * 100;
  wizardProgress.update(progress);

  // Show loading between steps
  showInlineLoading(wizardContainer, {
    message: 'Loading step...',
    size: 'sm'
  });

  setTimeout(() => {
    const loader = wizardContainer.querySelector('.inline-loading');
    if (loader) loader.remove();
    renderStep(step);
  }, 300);
}
```

### 9. Match Results Screen

**Infinite Scroll**: Contractor matches

```javascript
const resultsContainer = document.getElementById('match-results');
let currentPage = 1;
let hasMoreResults = true;

// Show initial skeletons
showContractorCardSkeletons(resultsContainer, 5);

// Load initial results
fetchMatchResults(contractorId, 1)
  .then(results => {
    resultsContainer.innerHTML = '';
    showPartialList(resultsContainer, results.matches, renderContractorCard);
    hasMoreResults = results.hasMore;
  });

// Initialize infinite scroll
const infiniteScroll = initInfiniteScroll(resultsContainer, async () => {
  if (!hasMoreResults) {
    infiniteScroll.destroy();
    return;
  }

  currentPage++;
  const moreResults = await fetchMatchResults(contractorId, currentPage);

  appendToPartialList(resultsContainer, moreResults.matches, renderContractorCard);

  hasMoreResults = moreResults.hasMore;
  if (!hasMoreResults) {
    infiniteScroll.setHasMore(false);
  }
}, {
  threshold: 300,
  debounceMs: 300
});

// Alternative: Load More Button
// const loadMoreBtn = showLoadMoreButton(resultsContainer, async () => {
//   currentPage++;
//   const moreResults = await fetchMatchResults(contractorId, currentPage);
//   appendToPartialList(resultsContainer, moreResults.matches, renderContractorCard);
//
//   if (!moreResults.hasMore) {
//     loadMoreBtn.remove();
//   }
// });
```

### 10. Lead Preview Screen (Contractor)

**Partial Content**: Blurred preview loading

```javascript
const leadContainer = document.getElementById('lead-preview');

// Stage 1: Skeleton
showJobPostingSkeletons(leadContainer, 1);

// Fetch lead preview
fetchLeadPreview(leadId)
  .then(lead => {
    leadContainer.innerHTML = `
      <div class="lead-preview">
        <h3>${lead.title}</h3>
        <p class="blurred-content">${lead.description}</p>
        <div class="lead-details blurred-content">
          <span>Location: ${lead.location}</span>
          <span>Budget: ${lead.budget}</span>
        </div>
        <button class="unlock-btn primary-btn ripple-container">
          Unlock Lead - $${lead.price}
        </button>
      </div>
    `;

    // Handle unlock
    leadContainer.querySelector('.unlock-btn').addEventListener('click', async () => {
      showLoadingOverlay({ message: 'Unlocking lead...' });

      try {
        const fullLead = await unlockLead(leadId);
        hideLoadingOverlay();

        // Remove blur
        leadContainer.querySelectorAll('.blurred-content').forEach(el => {
          el.classList.remove('blurred-content');
        });

        // Update content
        leadContainer.querySelector('p').textContent = fullLead.fullDescription;

        showToast({
          type: 'success',
          title: 'Lead Unlocked',
          message: 'You can now contact this homeowner.'
        });

      } catch (error) {
        hideLoadingOverlay();
        showErrorBanner({
          type: 'error',
          title: 'Unlock Failed',
          message: error.message
        });
      }
    });
  });
```

### 11. Checkout/Paywall Screen

**Payment Processing**: Full-screen overlay

```javascript
const checkoutForm = document.getElementById('checkout-form');

checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Validate form
  const isValid = validateForm(checkoutForm, {
    cardNumber: {
      required: true,
      pattern: /^\d{13,19}$/,
      message: 'Invalid card number'
    },
    cvv: {
      required: true,
      pattern: /^\d{3,4}$/,
      message: 'Invalid CVV'
    },
    expiryDate: {
      required: true,
      pattern: /^(0[1-9]|1[0-2])\/\d{2}$/,
      message: 'Invalid expiry date (MM/YY)'
    }
  });

  if (!isValid) return;

  // Show processing overlay
  showLoadingOverlay({
    message: 'Processing payment...',
    dismissible: false
  });

  try {
    const result = await processPayment(getFormData(checkoutForm));

    hideLoadingOverlay();

    // Show success
    showSuccessAnimation();

    showToast({
      type: 'success',
      title: 'Payment Successful',
      message: 'Your subscription is now active!'
    });

    setTimeout(() => navigateTo('home-feed'), 2000);

  } catch (error) {
    hideLoadingOverlay();

    showErrorBanner({
      type: 'error',
      title: 'Payment Failed',
      message: error.message,
      dismissible: true
    });
  }
});
```

### 12. Messaging Screen

**Message Thread**: Progressive message loading

```javascript
const messagesContainer = document.getElementById('messages-thread');
const messageForm = document.getElementById('message-form');
let isLoadingMessages = false;

// Show initial skeleton
showMessageThreadSkeletons(messagesContainer, 8);

// Load messages
fetchMessages(conversationId)
  .then(messages => {
    messagesContainer.innerHTML = '';
    showPartialList(messagesContainer, messages, renderMessage);

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  });

// Load older messages on scroll to top
messagesContainer.addEventListener('scroll', debounce(() => {
  if (messagesContainer.scrollTop < 50 && !isLoadingMessages) {
    isLoadingMessages = true;

    const loader = showInlineLoading(messagesContainer, {
      message: 'Loading older messages...',
      size: 'sm',
      position: 'center'
    });

    fetchOlderMessages(conversationId, oldestMessageId)
      .then(olderMessages => {
        loader.remove();
        isLoadingMessages = false;

        // Prepend messages
        const scrollBefore = messagesContainer.scrollHeight;
        prependMessages(olderMessages);
        const scrollAfter = messagesContainer.scrollHeight;

        // Maintain scroll position
        messagesContainer.scrollTop = scrollAfter - scrollBefore;
      });
  }
}, 300));

// Send message with optimistic UI
messageForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const messageText = messageForm.querySelector('textarea').value;

  // Optimistic UI
  const tempMessage = {
    id: `temp-${Date.now()}`,
    text: messageText,
    sent: true,
    timestamp: new Date(),
    status: 'sending'
  };

  appendMessage(tempMessage);
  messageForm.reset();

  try {
    const sentMessage = await sendMessage(conversationId, messageText);

    // Replace temp message
    const tempEl = document.querySelector(`[data-message-id="${tempMessage.id}"]`);
    if (tempEl) {
      tempEl.dataset.messageId = sentMessage.id;
      tempEl.classList.remove('message-sending');
      tempEl.classList.add('message-sent');
    }

  } catch (error) {
    // Mark as failed
    const tempEl = document.querySelector(`[data-message-id="${tempMessage.id}"]`);
    if (tempEl) {
      tempEl.classList.add('message-failed');

      // Add retry button
      const retryBtn = document.createElement('button');
      retryBtn.textContent = 'Retry';
      retryBtn.onclick = () => retryMessage(tempMessage);
      tempEl.appendChild(retryBtn);
    }

    showToast({
      type: 'error',
      title: 'Message Failed',
      message: 'Tap to retry',
      duration: 5000
    });
  }
});
```

### 13. Contractor Dashboard

**Multiple Widgets**: Dashboard loading orchestration

```javascript
const dashboardContainer = document.getElementById('dashboard-content');

// Show all widget skeletons simultaneously
dashboardContainer.innerHTML = `
  <div class="dashboard-grid">
    <div id="stats-widget"></div>
    <div id="chart-widget"></div>
    <div id="leads-widget"></div>
    <div id="messages-widget"></div>
  </div>
`;

showDashboardWidgetSkeleton(document.getElementById('stats-widget'), 'stats');
showDashboardWidgetSkeleton(document.getElementById('chart-widget'), 'chart');
showDashboardWidgetSkeleton(document.getElementById('leads-widget'), 'list');
showDashboardWidgetSkeleton(document.getElementById('messages-widget'), 'list');

// Load all widgets in parallel
Promise.all([
  fetchStats(),
  fetchChartData(),
  fetchRecentLeads(),
  fetchRecentMessages()
]).then(([stats, chartData, leads, messages]) => {
  // Render widgets with staggered animation
  setTimeout(() => renderStats(stats), 0);
  setTimeout(() => renderChart(chartData), 100);
  setTimeout(() => renderLeads(leads), 200);
  setTimeout(() => renderMessages(messages), 300);
});

// Infinite scroll for leads list
const leadsWidget = document.getElementById('leads-widget');
initInfiniteScroll(leadsWidget, async () => {
  const morLeads = await fetchMoreLeads();
  appendToPartialList(leadsWidget, moreLeads, renderLeadItem);
});
```

---

## Best Practices

### 1. Progressive Enhancement
```javascript
// ✅ Good: Progressive loading from skeleton to complete
const loader = initStagedLoading(container);
loader.toSkeleton();

fetchData().then(data => {
  loader.toPreview();
  renderPreview(data);

  return fetchFullData();
}).then(fullData => {
  loader.toComplete();
  renderComplete(fullData);
});

// ❌ Bad: All-or-nothing loading
fetchData().then(data => {
  container.innerHTML = renderComplete(data);
});
```

### 2. Content-Aware Skeletons
```javascript
// ✅ Good: Match skeleton to actual content structure
showContractorCardSkeletons(container, 3); // Matches contractor card layout

// ❌ Bad: Generic skeleton that doesn't match content
container.innerHTML = '<div class="spinner"></div>';
```

### 3. Loading Performance
```javascript
// ✅ Good: Debounce/throttle scroll events
const debouncedScroll = debounce(handleScroll, 300);
window.addEventListener('scroll', debouncedScroll);

// ❌ Bad: Raw scroll event listener
window.addEventListener('scroll', handleScroll); // Fires too frequently
```

### 4. Accessibility
```javascript
// ✅ Good: Announce loading states to screen readers
showLoadingOverlay({ message: 'Loading data...' });
// Automatically announces via aria-live

// ❌ Bad: Silent loading without screen reader feedback
container.innerHTML = '<div class="spinner"></div>';
```

### 5. Error Recovery
```javascript
// ✅ Good: Handle loading errors gracefully
fetchData()
  .then(renderContent)
  .catch(error => {
    showErrorBanner({
      type: 'error',
      title: 'Failed to load',
      message: 'Tap to retry',
      onDismiss: () => retryLoad()
    });
  });

// ❌ Bad: Silent failure
fetchData().then(renderContent); // No error handling
```

### 6. Optimistic UI Updates
```javascript
// ✅ Good: Show immediate feedback, handle errors
const tempItem = addTempItem(data);
saveItem(data)
  .then(savedItem => updateItem(tempItem.id, savedItem))
  .catch(error => {
    removeItem(tempItem.id);
    showErrorToast('Failed to save');
  });

// ❌ Bad: Wait for server response
saveItem(data).then(savedItem => addItem(savedItem));
```

### 7. Memory Management
```javascript
// ✅ Good: Clean up observers when done
const infiniteScroll = initInfiniteScroll(container, loadMore);

// Later, when navigating away:
infiniteScroll.destroy();

// ❌ Bad: Leave observers running
// infiniteScroll listener continues running after navigation
```

---

## Performance Optimization

### 1. Lazy Loading
```javascript
// Use data-src for images
<img data-src="large-image.jpg" alt="Description" class="lazy" />

// Auto-initialized on page load
initLazyImages('img[data-src]', {
  rootMargin: '50px' // Load 50px before viewport
});
```

### 2. Skeleton Rendering
```javascript
// ✅ Efficient: Use CSS for skeletons
.skeleton {
  background: var(--skeleton-base);
}

.skeleton::after {
  animation: shimmer 1.5s infinite;
}

// ❌ Inefficient: JavaScript-based shimmer
setInterval(() => {
  updateShimmerPosition();
}, 16); // 60fps
```

### 3. Debounce Scroll Events
```javascript
// ✅ Good: Debounce expensive operations
const debouncedSearch = debounce(performSearch, 300);
searchInput.addEventListener('input', (e) => {
  debouncedSearch(e.target.value);
});

// ❌ Bad: Execute on every input
searchInput.addEventListener('input', (e) => {
  performSearch(e.target.value); // Too frequent
});
```

### 4. Progressive Image Loading
```javascript
// ✅ Good: Load low-quality placeholder first
loadProgressiveImage(img, 'thumbnail.jpg', 'full-size.jpg');

// ❌ Bad: Load full image immediately
img.src = 'full-size.jpg'; // Slow on mobile networks
```

### 5. Batch DOM Updates
```javascript
// ✅ Good: Use DocumentFragment for multiple insertions
const fragment = document.createDocumentFragment();
items.forEach(item => {
  const el = createItemElement(item);
  fragment.appendChild(el);
});
container.appendChild(fragment); // Single reflow

// ❌ Bad: Insert one-by-one
items.forEach(item => {
  container.appendChild(createItemElement(item)); // Multiple reflows
});
```

---

## Testing Checklist

### Visual Testing
- [ ] Skeleton layouts match actual content structure
- [ ] Shimmer animation runs smoothly (no jank)
- [ ] Progressive loading transitions are smooth
- [ ] Loading indicators are properly positioned
- [ ] Responsive layouts work across breakpoints

### Functional Testing
- [ ] Infinite scroll loads more content correctly
- [ ] Load More button disables/enables properly
- [ ] Progressive images load placeholder then full image
- [ ] Staged loading transitions at correct times
- [ ] Loading overlays can be dismissed if configured

### Performance Testing
- [ ] Scroll events are debounced/throttled
- [ ] IntersectionObserver used instead of scroll listeners
- [ ] Lazy images only load when near viewport
- [ ] Skeleton rendering doesn't block main thread
- [ ] Memory usage is stable during infinite scroll

### Accessibility Testing
- [ ] Loading states announced to screen readers
- [ ] Progress indicators have aria-labels
- [ ] Loading overlays have proper ARIA attributes
- [ ] Keyboard navigation works during loading
- [ ] Reduced motion preference respected

### Network Testing
- [ ] Slow 3G: Loading states appear quickly
- [ ] Offline: Appropriate error messages shown
- [ ] Failed requests: Retry mechanisms work
- [ ] Progressive loading works on slow connections
- [ ] Optimistic UI rolls back on failure

### Browser Testing
- [ ] Chrome/Edge: All features work
- [ ] Firefox: All features work
- [ ] Safari: All features work
- [ ] Mobile browsers: Touch interactions work
- [ ] Older browsers: Graceful degradation

---

## Summary

**Key Features**:
- Progressive loading (skeleton → preview → complete)
- Content-aware skeleton patterns for all content types
- Loading progress indicators (linear, circular, percentage)
- Infinite scroll with debouncing
- Progressive image loading
- Full-screen and inline loading overlays
- Performance optimization utilities

**Integration Priority**:
1. **Critical**: Match Results, Home Feed, Messaging (high user interaction)
2. **Important**: Contractor Profile, Dashboard (data-heavy screens)
3. **Nice-to-have**: Parse Review, Job Wizard (less frequent usage)

**Performance Tips**:
- Use IntersectionObserver instead of scroll listeners
- Debounce expensive operations
- Lazy load images and heavy components
- Use CSS animations over JavaScript when possible
- Clean up observers when navigating away

**Accessibility**:
- All loading states announce to screen readers
- Support prefers-reduced-motion
- Maintain keyboard navigation during loading
- Provide clear error recovery paths
