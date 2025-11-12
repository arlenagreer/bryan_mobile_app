# Touch Gestures Integration Guide

Complete guide for integrating mobile-first touch interactions into the Contractor Match app.

## Table of Contents
- [Quick Start](#quick-start)
- [Configuration Reference](#configuration-reference)
- [JavaScript Functions](#javascript-functions)
- [Screen-by-Screen Integration](#screen-by-screen-integration)
- [Best Practices](#best-practices)
- [Accessibility](#accessibility)
- [Testing Checklist](#testing-checklist)

---

## Quick Start

### 1. Include Files

```html
<!-- In your HTML <head> -->
<link rel="stylesheet" href="enhancements/touch-gestures.css">

<!-- Before closing </body> -->
<script src="enhancements/touch-gestures.js"></script>
```

### 2. Basic Usage

```html
<!-- Swipeable list item -->
<div class="swipeable" data-swipe-actions='[
  {"label": "Delete", "icon": "🗑️", "class": "swipe-action-delete"}
]'>
  <p>Swipe left to reveal delete action</p>
</div>

<!-- Long-press for context menu -->
<button class="long-pressable" data-context-menu='[
  {"label": "Edit", "icon": "✏️"},
  {"label": "Delete", "icon": "🗑️", "destructive": true}
]'>
  Long press me
</button>

<!-- Pull-to-refresh container -->
<div class="pull-to-refresh-container" id="content">
  <!-- Your content here -->
</div>

<!-- Bottom sheet -->
<div class="bottom-sheet" id="filter-sheet">
  <h2>Filters</h2>
  <!-- Filter controls -->
</div>
```

### 3. JavaScript Initialization

```javascript
// Pull-to-refresh
const content = document.getElementById('content');
initPullToRefresh(content, async () => {
  // Fetch fresh data
  await fetchNewData();
});

// Bottom sheet
const filterSheet = document.getElementById('filter-sheet');
const filterBtn = document.getElementById('filter-btn');

filterBtn.addEventListener('click', () => {
  openBottomSheet(filterSheet);
});
```

---

## Configuration Reference

### Global Configuration

```javascript
const GESTURE_CONFIG = {
  swipe: {
    minDistance: 50,        // Minimum swipe distance (px)
    maxTime: 300,           // Maximum swipe duration (ms)
    velocityThreshold: 0.3, // Minimum velocity (px/ms)
    maxVerticalDeviation: 75 // Max vertical movement for horizontal swipe
  },

  pullToRefresh: {
    threshold: 80,          // Distance to trigger refresh
    maxPull: 120,           // Maximum pull distance
    resistance: 2.5,        // Pull resistance factor
    snapBackDuration: 300   // Snap-back animation duration
  },

  longPress: {
    duration: 500,          // Hold duration to trigger (ms)
    moveThreshold: 10       // Max movement allowed during press (px)
  },

  bottomSheet: {
    swipeThreshold: 100,    // Distance to dismiss
    snapThreshold: 0.5,     // Snap point (50% of height)
    velocityThreshold: 0.5  // Velocity to trigger dismiss
  },

  haptics: {
    light: 10,   // Light vibration duration
    medium: 20,  // Medium vibration duration
    heavy: 30    // Heavy vibration duration
  }
};
```

### Override Configuration

```javascript
// Override swipe config for specific element
initSwipeGesture(element, callbacks, {
  minDistance: 80,
  velocityThreshold: 0.5
});

// Override pull-to-refresh config
initPullToRefresh(container, onRefresh, {
  threshold: 100,
  resistance: 3
});
```

---

## JavaScript Functions

### Haptic Feedback

```javascript
/**
 * Trigger haptic feedback
 * @param {string} intensity - 'light', 'medium', or 'heavy'
 */
triggerHaptic('medium');
```

### Swipe Gestures

```javascript
/**
 * Initialize swipe gesture detection
 * @param {HTMLElement} element - Element to track
 * @param {Object} callbacks - Swipe direction callbacks
 * @param {Object} options - Configuration overrides
 */
const cleanup = initSwipeGesture(element, {
  onSwipeLeft: (el, data) => {
    console.log('Swiped left', data.velocity);
  },
  onSwipeRight: (el, data) => {
    console.log('Swiped right');
  },
  onSwipeUp: (el, data) => {
    console.log('Swiped up');
  },
  onSwipeDown: (el, data) => {
    console.log('Swiped down');
  }
});

// Later: cleanup when done
cleanup();
```

### Swipeable Items

```javascript
/**
 * Make list item swipeable to reveal actions
 * @param {HTMLElement} item - The swipeable item
 * @param {Object} options - Configuration
 */
const instance = makeSwipeable(item, {
  actions: [
    {
      label: 'Archive',
      icon: '📦',
      class: 'swipe-action-archive',
      callback: (el) => {
        console.log('Archived', el);
      }
    },
    {
      label: 'Delete',
      icon: '🗑️',
      class: 'swipe-action-delete',
      callback: (el) => {
        el.remove();
      }
    }
  ],
  maxSwipe: 120,
  snapThreshold: 60
});

// Reset swipe
instance.reset();

// Cleanup
instance.destroy();
```

```javascript
/**
 * Initialize all swipeable items in a container
 */
const list = initSwipeableList(container, '.list-item', {
  actions: [/* ... */]
});

// Reset all items
list.resetAll();

// Cleanup
list.destroy();
```

### Pull-to-Refresh

```javascript
/**
 * Initialize pull-to-refresh
 * @param {HTMLElement} container - Scrollable container
 * @param {Function} onRefresh - Async refresh callback
 * @param {Object} options - Configuration overrides
 */
const ptr = initPullToRefresh(container, async () => {
  try {
    const data = await fetchFreshData();
    updateUI(data);
  } catch (error) {
    console.error('Refresh failed:', error);
  }
}, {
  threshold: 80,
  maxPull: 120
});

// Cleanup
ptr.destroy();
```

### Long-Press

```javascript
/**
 * Initialize long-press detection
 * @param {HTMLElement} element - Element to detect long-press
 * @param {Function} onLongPress - Callback when triggered
 * @param {Object} options - Configuration overrides
 */
const longPress = initLongPress(element, (el, event) => {
  // Show context menu
  const rect = el.getBoundingClientRect();
  showContextMenu({
    items: [
      { label: 'Edit', icon: '✏️', callback: () => editItem(el) },
      { label: 'Share', icon: '📤', callback: () => shareItem(el) },
      { label: 'Delete', icon: '🗑️', destructive: true, callback: () => deleteItem(el) }
    ],
    position: { x: rect.left, y: rect.bottom + 8 }
  });
}, {
  duration: 600,
  moveThreshold: 15
});

// Cleanup
longPress.destroy();
```

### Context Menu

```javascript
/**
 * Show context menu at position
 * @param {Object} options - Menu configuration
 */
const menu = showContextMenu({
  items: [
    {
      label: 'Copy',
      icon: '📋',
      callback: () => {
        navigator.clipboard.writeText(text);
      }
    },
    {
      label: 'Delete',
      icon: '🗑️',
      destructive: true,
      callback: () => {
        deleteItem();
      }
    }
  ],
  position: { x: 100, y: 200 }
});

/**
 * Hide active context menu
 */
hideContextMenu();
```

### Bottom Sheet

```javascript
/**
 * Initialize bottom sheet with drag-to-dismiss
 * @param {HTMLElement} sheet - Bottom sheet element
 * @param {Object} options - Configuration
 */
const sheet = initBottomSheet(document.getElementById('my-sheet'), {
  swipeThreshold: 100,
  snapThreshold: 0.5
});

/**
 * Open/close bottom sheet
 */
openBottomSheet(sheetElement);
closeBottomSheet(sheetElement);

// Cleanup
sheet.destroy();
```

### Drag and Drop

```javascript
/**
 * Initialize drag and drop
 * @param {HTMLElement} draggable - Element to make draggable
 * @param {Object} options - Configuration
 */
const dropZones = document.querySelectorAll('.drop-zone');

const dragDrop = initDragDrop(draggable, {
  onDragStart: (el, data) => {
    console.log('Drag started', data);
  },
  onDragMove: (el, data) => {
    console.log('Dragging', data.x, data.y);
  },
  onDragEnd: (el, data) => {
    if (data.dropZone) {
      console.log('Dropped on zone', data.dropZone);
    } else {
      console.log('Dropped outside zones');
    }
  },
  dropZones: Array.from(dropZones)
});

// Cleanup
dragDrop.destroy();
```

---

## Screen-by-Screen Integration

### 1. Camera Capture

**Gestures**: Swipe navigation, pinch-to-zoom (future)

```html
<div class="camera-screen">
  <div class="camera-viewfinder" id="viewfinder">
    <!-- Camera feed -->
  </div>

  <div class="camera-controls">
    <button class="camera-capture-btn touchable" id="captureBtn">
      <span class="camera-shutter"></span>
    </button>
  </div>
</div>
```

```javascript
// Swipe left to access gallery
initSwipeGesture(document.getElementById('viewfinder'), {
  onSwipeLeft: () => {
    navigateToGallery();
  }
});

// Add touch feedback to capture button
document.getElementById('captureBtn').addEventListener('touchstart', () => {
  triggerHaptic('heavy');
});
```

### 2. Scanning/Processing

**Gestures**: Pull-to-retry (if failed)

```html
<div class="scanning-screen pull-to-refresh-container" id="scanningContainer">
  <div class="scanning-progress">
    <!-- Progress steps -->
  </div>
</div>
```

```javascript
// Pull to retry if OCR fails
if (scanFailed) {
  initPullToRefresh(document.getElementById('scanningContainer'), async () => {
    await retryOCR();
  });
}
```

### 3. Parse Review

**Gestures**: Swipe to confirm/dismiss, touch feedback on edit

```html
<div class="parse-review-screen">
  <div class="detected-fields">
    <div class="field-item swipeable" data-swipe-actions='[
      {"label": "Delete", "icon": "🗑️", "class": "swipe-action-delete"}
    ]'>
      <label>Company Name</label>
      <input type="text" value="ABC Roofing">
      <button class="edit-btn touchable">✏️</button>
    </div>
  </div>

  <div class="actions">
    <button class="save-btn touchable">Save Contractor</button>
  </div>
</div>
```

```javascript
// Initialize swipeable fields
initSwipeableList(document.querySelector('.detected-fields'), '.field-item', {
  actions: [
    {
      label: 'Delete Field',
      icon: '🗑️',
      class: 'swipe-action-delete',
      callback: (el) => {
        el.remove();
        triggerHaptic('medium');
      }
    }
  ]
});

// Touch feedback on buttons
document.querySelectorAll('.touchable').forEach(btn => {
  btn.addEventListener('touchstart', () => {
    triggerHaptic('light');
  });
});
```

### 4. Contractor Profile

**Gestures**: Swipe gallery, long-press for actions, bottom sheet for full info

```html
<div class="contractor-profile-screen">
  <div class="profile-header">
    <div class="profile-avatar touchable long-pressable"
         data-context-menu='[
           {"label": "View Full Size", "icon": "🔍"},
           {"label": "Share Profile", "icon": "📤"},
           {"label": "Report", "icon": "⚠️", "destructive": true}
         ]'>
      <img src="logo.jpg" alt="ABC Roofing">
    </div>
  </div>

  <div class="profile-photos swipe-container">
    <!-- Swipeable photo gallery -->
  </div>

  <button class="more-info-btn touchable" id="moreInfoBtn">
    Full Details ↑
  </button>
</div>

<!-- Bottom sheet for full details -->
<div class="bottom-sheet" id="profileDetails">
  <h2>Complete Profile</h2>
  <!-- All profile information -->
</div>
```

```javascript
// Long-press on avatar for context menu
initLongPress(document.querySelector('.profile-avatar'), (el) => {
  const rect = el.getBoundingClientRect();
  showContextMenu({
    items: [
      { label: 'View Full Size', icon: '🔍', callback: () => viewFullImage() },
      { label: 'Share Profile', icon: '📤', callback: () => shareProfile() },
      { label: 'Report', icon: '⚠️', destructive: true, callback: () => reportProfile() }
    ],
    position: { x: rect.left, y: rect.bottom + 8 }
  });
});

// Photo gallery swipe
const photos = document.querySelectorAll('.profile-photo');
photos.forEach((photo, index) => {
  initSwipeGesture(photo, {
    onSwipeLeft: () => {
      showNextPhoto(index);
    },
    onSwipeRight: () => {
      showPreviousPhoto(index);
    }
  });
});

// Bottom sheet for full details
const detailsSheet = initBottomSheet(document.getElementById('profileDetails'));
document.getElementById('moreInfoBtn').addEventListener('click', () => {
  openBottomSheet(document.getElementById('profileDetails'));
});
```

### 5. Match Results

**Gestures**: Swipeable cards, pull-to-refresh, bottom sheet for filters

```html
<div class="match-results-screen pull-to-refresh-container" id="resultsContainer">
  <div class="results-header">
    <h1>5 Matches Found</h1>
    <button class="filter-btn touchable" id="filterBtn">🔧 Filters</button>
  </div>

  <div class="match-list">
    <div class="match-card swipeable" data-swipe-actions='[
      {"label": "Shortlist", "icon": "⭐", "class": "swipe-action-shortlist"},
      {"label": "Pass", "icon": "👎", "class": "swipe-action-pass"}
    ]'>
      <!-- Contractor match card -->
    </div>
  </div>
</div>

<!-- Filter bottom sheet -->
<div class="bottom-sheet" id="filterSheet">
  <h2>Filter Results</h2>
  <!-- Filter controls -->
  <button class="apply-btn touchable">Apply Filters</button>
</div>
```

```javascript
// Pull-to-refresh for new matches
initPullToRefresh(document.getElementById('resultsContainer'), async () => {
  await refreshMatches();
});

// Swipeable match cards
initSwipeableList(document.querySelector('.match-list'), '.match-card', {
  actions: [
    {
      label: 'Shortlist',
      icon: '⭐',
      class: 'swipe-action-shortlist',
      callback: (el) => {
        addToShortlist(el.dataset.contractorId);
      }
    },
    {
      label: 'Pass',
      icon: '👎',
      class: 'swipe-action-pass',
      callback: (el) => {
        removeMatch(el.dataset.contractorId);
        el.remove();
      }
    }
  ]
});

// Filter bottom sheet
const filterSheet = initBottomSheet(document.getElementById('filterSheet'));
document.getElementById('filterBtn').addEventListener('click', () => {
  openBottomSheet(document.getElementById('filterSheet'));
});
```

### 6. Lead Preview (Contractor Side)

**Gestures**: Swipe actions, long-press for details

```html
<div class="lead-preview-screen">
  <div class="lead-card swipeable long-pressable"
       data-swipe-actions='[
         {"label": "Unlock", "icon": "🔓", "class": "swipe-action-unlock"},
         {"label": "Pass", "icon": "👎", "class": "swipe-action-pass"}
       ]'>
    <div class="lead-preview">
      <h3>Roof Repair Request</h3>
      <p class="lead-distance">3-5 miles away</p>
      <div class="lead-scope-tags">
        <span class="tag">Asphalt Shingles</span>
        <span class="tag">Leak Repair</span>
      </div>
    </div>

    <div class="unlock-cta">
      <button class="unlock-btn touchable">Unlock for $12</button>
    </div>
  </div>
</div>
```

```javascript
// Swipe to unlock or pass
initSwipeableList(document.querySelector('.lead-preview-screen'), '.lead-card', {
  actions: [
    {
      label: 'Unlock Lead',
      icon: '🔓',
      class: 'swipe-action-unlock',
      callback: (el) => {
        unlockLead(el.dataset.leadId);
      }
    },
    {
      label: 'Pass',
      icon: '👎',
      class: 'swipe-action-pass',
      callback: (el) => {
        passOnLead(el.dataset.leadId);
        el.remove();
      }
    }
  ]
});

// Long-press for preview details
initLongPress(document.querySelector('.lead-card'), (el) => {
  showLeadPreviewDetails(el.dataset.leadId);
});
```

### 7. Messaging

**Gestures**: Swipe to reply, long-press for options, pull-to-refresh

```html
<div class="messaging-screen pull-to-refresh-container" id="messageContainer">
  <div class="message-list">
    <div class="message-item swipeable long-pressable"
         data-swipe-actions='[
           {"label": "Reply", "icon": "↩️", "class": "swipe-action-reply"}
         ]'
         data-context-menu='[
           {"label": "Reply", "icon": "↩️"},
           {"label": "Forward", "icon": "➡️"},
           {"label": "Delete", "icon": "🗑️", "destructive": true}
         ]'>
      <div class="message-content">
        <p>Can you start next week?</p>
        <span class="message-time">10:30 AM</span>
      </div>
    </div>
  </div>

  <div class="message-input">
    <textarea placeholder="Type a message..." class="touchable"></textarea>
    <button class="send-btn touchable">Send</button>
  </div>
</div>
```

```javascript
// Pull-to-refresh messages
initPullToRefresh(document.getElementById('messageContainer'), async () => {
  await loadNewMessages();
});

// Swipe to reply
initSwipeableList(document.querySelector('.message-list'), '.message-item', {
  actions: [
    {
      label: 'Reply',
      icon: '↩️',
      class: 'swipe-action-reply',
      callback: (el) => {
        focusReplyInput(el.dataset.messageId);
      }
    }
  ]
});

// Long-press for message options
document.querySelectorAll('.message-item').forEach(msg => {
  initLongPress(msg, (el) => {
    const rect = el.getBoundingClientRect();
    showContextMenu({
      items: [
        { label: 'Reply', icon: '↩️', callback: () => replyToMessage(el) },
        { label: 'Forward', icon: '➡️', callback: () => forwardMessage(el) },
        { label: 'Delete', icon: '🗑️', destructive: true, callback: () => deleteMessage(el) }
      ],
      position: { x: rect.left, y: rect.bottom + 8 }
    });
  });
});
```

### 8. Post Job Wizard

**Gestures**: Swipe between steps, drag-and-drop photos

```html
<div class="post-job-wizard">
  <div class="wizard-steps">
    <!-- Swipeable step navigation -->
  </div>

  <div class="photo-upload">
    <h3>Upload Photos</h3>
    <div class="photo-grid">
      <div class="photo-item draggable" draggable="true">
        <img src="photo1.jpg" alt="Photo 1">
      </div>
      <div class="photo-item draggable" draggable="true">
        <img src="photo2.jpg" alt="Photo 2">
      </div>
    </div>
    <div class="drop-zone">Drop to reorder</div>
  </div>
</div>
```

```javascript
// Swipe between wizard steps
const steps = document.querySelectorAll('.wizard-step');
steps.forEach((step, index) => {
  initSwipeGesture(step, {
    onSwipeLeft: () => {
      if (index < steps.length - 1) {
        goToStep(index + 1);
      }
    },
    onSwipeRight: () => {
      if (index > 0) {
        goToStep(index - 1);
      }
    }
  });
});

// Drag-and-drop photo reordering
const photos = document.querySelectorAll('.photo-item');
const dropZones = document.querySelectorAll('.drop-zone');

photos.forEach(photo => {
  initDragDrop(photo, {
    onDragEnd: (el, data) => {
      if (data.dropZone) {
        reorderPhoto(el, data.dropZone);
      }
    },
    dropZones: Array.from(dropZones)
  });
});
```

### 9. Home Feed

**Gestures**: Pull-to-refresh, swipeable action cards, bottom sheet navigation

```html
<div class="home-feed-screen pull-to-refresh-container" id="homeFeed">
  <div class="feed-cards">
    <div class="action-card swipeable touchable"
         data-swipe-actions='[
           {"label": "Dismiss", "icon": "✕", "class": "swipe-action-dismiss"}
         ]'>
      <h3>Post a New Job</h3>
      <p>Find contractors in your area</p>
    </div>

    <div class="nearby-contractors-card touchable" id="nearbyCard">
      <h3>Nearby Contractors</h3>
      <p>Tap to browse</p>
    </div>
  </div>

  <button class="fab touchable" id="quickActionFab">+</button>
</div>

<!-- Quick actions bottom sheet -->
<div class="bottom-sheet" id="quickActionsSheet">
  <h2>Quick Actions</h2>
  <button class="action-btn touchable">📸 Scan Business Card</button>
  <button class="action-btn touchable">📝 Post Job</button>
  <button class="action-btn touchable">🔍 Browse Contractors</button>
</div>
```

```javascript
// Pull-to-refresh feed
initPullToRefresh(document.getElementById('homeFeed'), async () => {
  await refreshFeed();
});

// Swipeable action cards
initSwipeableList(document.querySelector('.feed-cards'), '.action-card', {
  actions: [
    {
      label: 'Dismiss',
      icon: '✕',
      class: 'swipe-action-dismiss',
      callback: (el) => {
        el.remove();
      }
    }
  ]
});

// FAB with quick actions sheet
const quickActionsSheet = initBottomSheet(document.getElementById('quickActionsSheet'));
document.getElementById('quickActionFab').addEventListener('click', () => {
  openBottomSheet(document.getElementById('quickActionsSheet'));
});
```

### 10. Checkout/Paywall

**Gestures**: Swipe between payment options, touch feedback

```html
<div class="checkout-screen">
  <div class="payment-tabs swipe-container">
    <div class="payment-option touchable active" data-option="per-lead">
      <h3>Per-Lead</h3>
      <p>$12 per unlocked lead</p>
    </div>
    <div class="payment-option touchable" data-option="subscription">
      <h3>Subscription</h3>
      <p>$49/month unlimited</p>
    </div>
  </div>

  <div class="payment-methods">
    <button class="payment-btn touchable apple-pay">
      Apple Pay
    </button>
    <button class="payment-btn touchable google-pay">
      Google Pay
    </button>
  </div>
</div>
```

```javascript
// Swipe between payment tabs
const paymentOptions = document.querySelectorAll('.payment-option');
paymentOptions.forEach((option, index) => {
  initSwipeGesture(option, {
    onSwipeLeft: () => {
      if (index < paymentOptions.length - 1) {
        selectPaymentOption(index + 1);
      }
    },
    onSwipeRight: () => {
      if (index > 0) {
        selectPaymentOption(index - 1);
      }
    }
  });
});

// Touch feedback on payment buttons
document.querySelectorAll('.payment-btn').forEach(btn => {
  btn.addEventListener('touchstart', () => {
    triggerHaptic('medium');
  });
});
```

### 11. Contractor Dashboard

**Gestures**: Pull-to-refresh, swipeable stats cards, bottom sheet for details

```html
<div class="contractor-dashboard pull-to-refresh-container" id="dashboard">
  <div class="stats-overview">
    <div class="stat-card swipeable touchable"
         data-swipe-actions='[
           {"label": "Details", "icon": "📊", "class": "swipe-action-details"}
         ]'>
      <h3>Active Leads</h3>
      <p class="stat-value">12</p>
    </div>
  </div>

  <div class="pending-leads-list">
    <div class="lead-item swipeable long-pressable"
         data-swipe-actions='[
           {"label": "Contact", "icon": "📞", "class": "swipe-action-contact"},
           {"label": "Archive", "icon": "📦", "class": "swipe-action-archive"}
         ]'>
      <!-- Lead details -->
    </div>
  </div>
</div>

<!-- Lead details bottom sheet -->
<div class="bottom-sheet" id="leadDetailsSheet">
  <h2>Lead Details</h2>
  <!-- Full lead information -->
</div>
```

```javascript
// Pull-to-refresh dashboard
initPullToRefresh(document.getElementById('dashboard'), async () => {
  await refreshDashboard();
});

// Swipeable stat cards
initSwipeableList(document.querySelector('.stats-overview'), '.stat-card', {
  actions: [
    {
      label: 'View Details',
      icon: '📊',
      class: 'swipe-action-details',
      callback: (el) => {
        showStatDetails(el.dataset.statType);
      }
    }
  ]
});

// Swipeable lead items
initSwipeableList(document.querySelector('.pending-leads-list'), '.lead-item', {
  actions: [
    {
      label: 'Contact',
      icon: '📞',
      class: 'swipe-action-contact',
      callback: (el) => {
        contactCustomer(el.dataset.leadId);
      }
    },
    {
      label: 'Archive',
      icon: '📦',
      class: 'swipe-action-archive',
      callback: (el) => {
        archiveLead(el.dataset.leadId);
        el.remove();
      }
    }
  ]
});

// Long-press for lead details
document.querySelectorAll('.lead-item').forEach(lead => {
  initLongPress(lead, (el) => {
    loadLeadDetails(el.dataset.leadId);
    openBottomSheet(document.getElementById('leadDetailsSheet'));
  });
});
```

### 12. Permissions Screen

**Gestures**: Touch feedback on allow buttons

```html
<div class="permissions-screen">
  <div class="permission-card">
    <div class="permission-icon">📷</div>
    <h3>Camera Access</h3>
    <p>We use your camera to scan contractor logos and business cards</p>
    <button class="allow-btn touchable primary-btn" id="cameraPermission">
      Allow Camera
    </button>
  </div>

  <div class="permission-card">
    <div class="permission-icon">📍</div>
    <h3>Location Access</h3>
    <p>Helps find nearby contractors and prevents duplicate entries</p>
    <button class="allow-btn touchable primary-btn" id="locationPermission">
      Allow Location
    </button>
  </div>
</div>
```

```javascript
// Touch feedback on permission buttons
document.querySelectorAll('.allow-btn').forEach(btn => {
  btn.addEventListener('touchstart', () => {
    triggerHaptic('medium');
  });

  btn.addEventListener('click', async () => {
    const granted = await requestPermission(btn.id);
    if (granted) {
      btn.textContent = '✓ Granted';
      btn.disabled = true;
    }
  });
});
```

### 13. Splash/Onboarding

**Gestures**: Swipe between onboarding screens

```html
<div class="onboarding-container">
  <div class="onboarding-screens">
    <div class="onboarding-screen active" data-screen="0">
      <h1>Snap. Discover. Connect.</h1>
      <p>Find contractors instantly with your camera</p>
    </div>

    <div class="onboarding-screen" data-screen="1">
      <h1>Smart Matching</h1>
      <p>AI-powered contractor recommendations</p>
    </div>

    <div class="onboarding-screen" data-screen="2">
      <h1>Get Started</h1>
      <button class="get-started-btn touchable">Start Now</button>
    </div>
  </div>

  <div class="onboarding-dots">
    <span class="dot active"></span>
    <span class="dot"></span>
    <span class="dot"></span>
  </div>
</div>
```

```javascript
// Swipe between onboarding screens
const screens = document.querySelectorAll('.onboarding-screen');
let currentScreen = 0;

screens.forEach((screen, index) => {
  initSwipeGesture(screen, {
    onSwipeLeft: () => {
      if (index < screens.length - 1) {
        goToScreen(index + 1);
      }
    },
    onSwipeRight: () => {
      if (index > 0) {
        goToScreen(index - 1);
      }
    }
  });
});

function goToScreen(index) {
  screens[currentScreen].classList.remove('active');
  screens[index].classList.add('active');

  document.querySelectorAll('.dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });

  currentScreen = index;
}

// Touch feedback on get started button
document.querySelector('.get-started-btn').addEventListener('touchstart', () => {
  triggerHaptic('heavy');
});
```

---

## Best Practices

### 1. **Consistent Gesture Language**
- **Swipe Left**: Next/Forward/Delete
- **Swipe Right**: Previous/Back/Undo
- **Swipe Down**: Refresh/Reveal More
- **Long Press**: Context Menu/More Options
- **Double Tap**: Quick Action (Favorite/Like)

### 2. **Visual Feedback**
- Always provide visual feedback for touch interactions
- Use transform scale for touchable elements
- Show swipe hints for first-time users
- Animate transitions smoothly

```css
.touchable {
  transition: transform 120ms cubic-bezier(0.2, 0, 0, 1);
}

.touchable:active {
  transform: scale(0.96);
}
```

### 3. **Progressive Disclosure**
- Don't overwhelm users with all gestures at once
- Introduce gestures contextually
- Use tooltips or hints for advanced gestures

```html
<div class="swipe-hint" data-hint="swipe-to-delete">
  ← Swipe to delete
</div>
```

### 4. **Haptic Feedback Strategy**
- **Light**: Navigation, button taps, swipe actions
- **Medium**: Confirmations, context menu, bottom sheet
- **Heavy**: Important actions, capture, long-press trigger

### 5. **Touch Target Sizing**
- Minimum touch target: **44×44px** (iOS) or **48×48px** (Material Design)
- Add padding to small elements to increase hit area
- Ensure adequate spacing between touchable elements

```css
.touchable {
  min-width: 44px;
  min-height: 44px;
  padding: var(--spacing-md);
}
```

### 6. **Gesture Conflict Resolution**
- Use `touch-action` CSS to prevent unintended gestures
- Disable scroll during swipe interactions
- Cancel long-press if user moves finger

```css
.swipeable {
  touch-action: pan-y; /* Allow vertical scroll only */
}

.pull-to-refresh-container {
  touch-action: pan-y; /* Allow pull gesture */
}
```

### 7. **Performance Optimization**
- Use CSS transforms instead of position changes
- Debounce drag events
- Clean up event listeners when elements are removed
- Use passive event listeners when possible

```javascript
element.addEventListener('touchstart', handler, { passive: true });
```

### 8. **Error Prevention**
- Confirm destructive swipe actions
- Add undo functionality for important actions
- Prevent accidental touches with confirmation dialogs

```javascript
makeSwipeable(item, {
  actions: [
    {
      label: 'Delete',
      icon: '🗑️',
      class: 'swipe-action-delete',
      callback: (el) => {
        if (confirm('Delete this item?')) {
          deleteItem(el);
        }
      }
    }
  ]
});
```

---

## Accessibility

### 1. **Keyboard Navigation**
All touch gestures should have keyboard equivalents:

```html
<button class="swipeable"
        tabindex="0"
        role="button"
        aria-label="Swipe to delete or press Delete key">
  Item content
</button>
```

```javascript
element.addEventListener('keydown', (e) => {
  if (e.key === 'Delete' || e.key === 'Backspace') {
    deleteItem(element);
  }
});
```

### 2. **Screen Reader Announcements**
Announce gesture results to screen readers:

```javascript
function announceToScreenReader(message, priority = 'polite') {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.className = 'sr-only';
  announcement.textContent = message;
  document.body.appendChild(announcement);

  setTimeout(() => announcement.remove(), 1000);
}

// Usage
makeSwipeable(item, {
  actions: [
    {
      label: 'Delete',
      callback: (el) => {
        el.remove();
        announceToScreenReader('Item deleted', 'assertive');
      }
    }
  ]
});
```

### 3. **Focus Management**
Manage focus after gesture interactions:

```javascript
function showContextMenu(options) {
  const menu = createMenu(options);
  document.body.appendChild(menu);

  // Focus first menu item
  const firstItem = menu.querySelector('.context-menu-item');
  if (firstItem) {
    firstItem.focus();
  }
}

function closeContextMenu() {
  const menu = document.getElementById('active-context-menu');

  // Return focus to trigger element
  if (menu && menu.triggerElement) {
    menu.triggerElement.focus();
  }

  menu?.remove();
}
```

### 4. **Reduced Motion Support**
Respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  .touchable,
  .swipeable,
  .bottom-sheet {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }

  .pull-to-refresh-indicator {
    animation: none;
  }
}
```

### 5. **Alternative Interaction Methods**
Provide buttons for critical gesture actions:

```html
<div class="swipeable-item">
  <div class="item-content">
    Item with swipe-to-delete
  </div>

  <!-- Alternative button for accessibility -->
  <button class="delete-btn sr-only-focusable"
          aria-label="Delete item">
    Delete
  </button>
</div>
```

```css
.sr-only-focusable {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

.sr-only-focusable:focus {
  position: static;
  width: auto;
  height: auto;
  margin: 0;
  overflow: visible;
  clip: auto;
}
```

---

## Testing Checklist

### Device Testing
- [ ] iPhone SE (small screen)
- [ ] iPhone 12/13/14 (standard)
- [ ] iPhone 14 Pro Max (large)
- [ ] iPad (tablet landscape)
- [ ] Android phones (various sizes)
- [ ] Android tablets

### Gesture Testing
- [ ] **Swipe gestures** work in all directions
- [ ] **Pull-to-refresh** triggers at correct threshold
- [ ] **Long-press** activates after correct duration
- [ ] **Context menus** position correctly on screen edges
- [ ] **Bottom sheets** can be dragged to dismiss
- [ ] **Drag-and-drop** works across drop zones
- [ ] **Swipeable items** snap correctly
- [ ] **Haptic feedback** works on supported devices

### Performance Testing
- [ ] No frame drops during gestures
- [ ] Smooth animations on low-end devices
- [ ] No memory leaks from event listeners
- [ ] Touch events don't interfere with scroll

### Accessibility Testing
- [ ] All gestures have keyboard equivalents
- [ ] Screen reader announces gesture results
- [ ] Focus management works correctly
- [ ] Reduced motion respected
- [ ] Touch targets meet minimum size (44×44px)

### Edge Cases
- [ ] Gestures work near screen edges
- [ ] Multiple simultaneous touches handled
- [ ] Fast repeated gestures don't break UI
- [ ] Gestures canceled correctly on touch-cancel
- [ ] Works with VoiceOver/TalkBack enabled

### Integration Testing
- [ ] Gestures work with loading states
- [ ] Gestures work with error states
- [ ] Gestures work with empty states
- [ ] Gestures integrate with animations
- [ ] No conflicts between different gesture types

### User Experience Testing
- [ ] Gestures feel natural and responsive
- [ ] Visual feedback is clear
- [ ] Users understand gesture affordances
- [ ] No accidental gesture triggers
- [ ] Recovery from mistakes is easy

---

## Troubleshooting

### Issue: Swipe not detected
**Causes**:
- Touch target too small
- `touch-action` preventing gesture
- Interference from parent scroll container

**Solutions**:
```css
.swipeable {
  touch-action: pan-y; /* Allow horizontal swipe */
  min-height: 44px;
}
```

### Issue: Pull-to-refresh triggering during scroll
**Causes**:
- Not checking scroll position
- Touch threshold too low

**Solutions**:
```javascript
function handleTouchStart(e) {
  // Only allow pull when at top
  if (container.scrollTop === 0 && !isRefreshing) {
    startY = e.touches[0].clientY;
    isPulling = true;
  }
}
```

### Issue: Context menu off-screen
**Causes**:
- Not adjusting for viewport boundaries

**Solutions**:
```javascript
// Adjust menu position
if (x + menuRect.width > viewportWidth) {
  x = viewportWidth - menuRect.width - 16;
}
if (y + menuRect.height > viewportHeight) {
  y = viewportHeight - menuRect.height - 16;
}
```

### Issue: Haptics not working
**Causes**:
- Device doesn't support Vibration API
- Vibration permissions denied

**Solutions**:
```javascript
function triggerHaptic(intensity = 'medium') {
  if ('vibrate' in navigator) {
    const duration = GESTURE_CONFIG.haptics[intensity];
    navigator.vibrate(duration);
  }
  // Gracefully degrade if not supported
}
```

### Issue: Bottom sheet not dismissing
**Causes**:
- Event listeners not attached to handle
- Incorrect threshold calculation

**Solutions**:
```javascript
// Ensure handle exists and has listeners
let handle = sheet.querySelector('.bottom-sheet-handle');
if (!handle) {
  handle = document.createElement('div');
  handle.className = 'bottom-sheet-handle';
  sheet.insertBefore(handle, sheet.firstChild);
}

handle.addEventListener('touchstart', handleTouchStart, { passive: false });
```

---

## Summary

This touch gestures system provides:

✅ **Mobile-First Interactions**: Native-feeling touch gestures for iOS and Android
✅ **Comprehensive Coverage**: Swipe, pull-to-refresh, long-press, drag-drop, bottom sheets
✅ **Accessibility**: Keyboard alternatives, screen reader support, reduced motion
✅ **Performance**: Hardware-accelerated transforms, passive listeners, cleanup functions
✅ **Haptic Feedback**: Tactile responses for enhanced user experience
✅ **Auto-Initialization**: Works out of the box with data attributes
✅ **Customizable**: Override all configuration options
✅ **13 Screen Integration**: Complete examples for all app screens

**Next Steps**:
1. Add touch gesture classes to your HTML elements
2. Include touch-gestures.css and touch-gestures.js
3. Test on real devices (not just browser DevTools)
4. Customize configuration for your app's needs
5. Gather user feedback and iterate

For questions or issues, refer to the troubleshooting section or review the inline code comments in touch-gestures.js.
