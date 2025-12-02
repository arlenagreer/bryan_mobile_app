/**
 * Touch Gestures Enhancement
 * Mobile-first touch interactions for Contractor Match app
 *
 * Features:
 * - Swipe gestures (navigation, dismissal, action reveal)
 * - Pull-to-refresh
 * - Long-press context menus
 * - Bottom sheet drag handling
 * - Drag and drop
 * - Haptic feedback
 * - Touch event coordination
 *
 * @version 1.0.0
 */

// ============================================================
// CONFIGURATION & CONSTANTS
// ============================================================

const GESTURE_CONFIG = {
  // Swipe detection thresholds
  swipe: {
    minDistance: 50,        // Minimum swipe distance in pixels
    maxTime: 300,           // Maximum swipe duration in ms
    velocityThreshold: 0.3, // Minimum velocity (pixels/ms)
    maxVerticalDeviation: 75 // Max vertical movement for horizontal swipe
  },

  // Pull-to-refresh
  pullToRefresh: {
    threshold: 80,          // Distance to trigger refresh
    maxPull: 120,           // Maximum pull distance
    resistance: 2.5,        // Pull resistance factor
    snapBackDuration: 300   // Snap-back animation duration
  },

  // Long-press
  longPress: {
    duration: 500,          // Hold duration to trigger
    moveThreshold: 10       // Max movement allowed during press
  },

  // Bottom sheet
  bottomSheet: {
    swipeThreshold: 100,    // Distance to dismiss
    snapThreshold: 0.5,     // Snap point (50% of height)
    velocityThreshold: 0.5  // Velocity to trigger dismiss
  },

  // Haptic feedback
  haptics: {
    light: 10,
    medium: 20,
    heavy: 30
  }
};

// ============================================================
// HAPTIC FEEDBACK
// ============================================================

/**
 * Trigger haptic feedback (if supported)
 */
function triggerHaptic(intensity = 'medium') {
  if ('vibrate' in navigator) {
    const duration = GESTURE_CONFIG.haptics[intensity] || GESTURE_CONFIG.haptics.medium;
    navigator.vibrate(duration);
  }
}

// ============================================================
// SWIPE GESTURE DETECTION
// ============================================================

/**
 * Initialize swipe gesture detection on an element
 * @param {HTMLElement} element - Element to track swipes on
 * @param {Object} callbacks - { onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown }
 * @param {Object} options - Configuration overrides
 */
function initSwipeGesture(element, callbacks = {}, options = {}) {
  const config = { ...GESTURE_CONFIG.swipe, ...options };

  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let isSwiping = false;

  function handleTouchStart(e) {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchStartTime = Date.now();
    isSwiping = true;
  }

  function handleTouchMove(e) {
    if (!isSwiping) return;

    // Prevent default for horizontal swipes to avoid page navigation
    const touch = e.touches[0];
    const deltaX = Math.abs(touch.clientX - touchStartX);
    const deltaY = Math.abs(touch.clientY - touchStartY);

    if (deltaX > deltaY) {
      e.preventDefault();
    }
  }

  function handleTouchEnd(e) {
    if (!isSwiping) return;

    const touch = e.changedTouches[0];
    const touchEndX = touch.clientX;
    const touchEndY = touch.clientY;
    const touchEndTime = Date.now();

    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const deltaTime = touchEndTime - touchStartTime;

    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    const velocity = Math.max(absX, absY) / deltaTime;

    // Determine swipe direction
    if (deltaTime < config.maxTime && velocity > config.velocityThreshold) {
      if (absX > absY && absX > config.minDistance) {
        // Horizontal swipe
        if (absY < config.maxVerticalDeviation) {
          if (deltaX > 0 && callbacks.onSwipeRight) {
            triggerHaptic('light');
            callbacks.onSwipeRight(element, { deltaX, deltaY, velocity });
          } else if (deltaX < 0 && callbacks.onSwipeLeft) {
            triggerHaptic('light');
            callbacks.onSwipeLeft(element, { deltaX, deltaY, velocity });
          }
        }
      } else if (absY > config.minDistance) {
        // Vertical swipe
        if (deltaY > 0 && callbacks.onSwipeDown) {
          triggerHaptic('light');
          callbacks.onSwipeDown(element, { deltaX, deltaY, velocity });
        } else if (deltaY < 0 && callbacks.onSwipeUp) {
          triggerHaptic('light');
          callbacks.onSwipeUp(element, { deltaX, deltaY, velocity });
        }
      }
    }

    isSwiping = false;
  }

  element.addEventListener('touchstart', handleTouchStart, { passive: false });
  element.addEventListener('touchmove', handleTouchMove, { passive: false });
  element.addEventListener('touchend', handleTouchEnd, { passive: true });

  // Return cleanup function
  return () => {
    element.removeEventListener('touchstart', handleTouchStart);
    element.removeEventListener('touchmove', handleTouchMove);
    element.removeEventListener('touchend', handleTouchEnd);
  };
}

// ============================================================
// SWIPEABLE ITEMS (with action reveal)
// ============================================================

/**
 * Make list items swipeable to reveal actions
 * @param {HTMLElement} item - The swipeable item
 * @param {Object} options - { actions: [{ label, icon, class, callback }], maxSwipe }
 */
function makeSwipeable(item, options = {}) {
  const {
    actions = [],
    maxSwipe = 120,
    snapThreshold = 60
  } = options;

  if (!item.classList.contains('swipeable')) {
    item.classList.add('swipeable');
  }

  // Create actions container if it doesn't exist
  let actionsContainer = item.querySelector('.swipe-actions');
  if (!actionsContainer && actions.length > 0) {
    actionsContainer = document.createElement('div');
    actionsContainer.className = 'swipe-actions';

    actions.forEach(action => {
      const actionBtn = document.createElement('button');
      actionBtn.className = `swipe-action ${action.class || ''}`;
      actionBtn.innerHTML = `
        ${action.icon ? `<span class="swipe-action-icon">${action.icon}</span>` : ''}
        <span class="swipe-action-label">${action.label}</span>
      `;
      actionBtn.addEventListener('click', () => {
        if (action.callback) action.callback(item);
        resetSwipe();
      });
      actionsContainer.appendChild(actionBtn);
    });

    item.appendChild(actionsContainer);
  }

  let startX = 0;
  let currentX = 0;
  let isDragging = false;

  function handleTouchStart(e) {
    startX = e.touches[0].clientX;
    currentX = startX;
    isDragging = true;
    item.style.transition = 'none';
  }

  function handleTouchMove(e) {
    if (!isDragging) return;

    currentX = e.touches[0].clientX;
    let deltaX = currentX - startX;

    // Only allow left swipe (reveal actions on right)
    if (deltaX < 0) {
      deltaX = Math.max(deltaX, -maxSwipe);
      item.style.transform = `translateX(${deltaX}px)`;
      e.preventDefault();
    }
  }

  function handleTouchEnd() {
    if (!isDragging) return;
    isDragging = false;

    const deltaX = currentX - startX;
    item.style.transition = '';

    if (deltaX < -snapThreshold) {
      // Snap to revealed state
      item.style.transform = `translateX(-${maxSwipe}px)`;
      item.classList.add('swiped');
    } else {
      // Snap back to closed state
      resetSwipe();
    }
  }

  function resetSwipe() {
    item.style.transform = '';
    item.classList.remove('swiped');
  }

  item.addEventListener('touchstart', handleTouchStart, { passive: false });
  item.addEventListener('touchmove', handleTouchMove, { passive: false });
  item.addEventListener('touchend', handleTouchEnd, { passive: true });

  // Close on tap outside
  document.addEventListener('click', (e) => {
    if (!item.contains(e.target) && item.classList.contains('swiped')) {
      resetSwipe();
    }
  });

  return {
    reset: resetSwipe,
    destroy: () => {
      item.removeEventListener('touchstart', handleTouchStart);
      item.removeEventListener('touchmove', handleTouchMove);
      item.removeEventListener('touchend', handleTouchEnd);
    }
  };
}

/**
 * Initialize swipeable items in a container
 */
function initSwipeableList(container, itemSelector = '.swipeable', actionConfig) {
  const items = container.querySelectorAll(itemSelector);
  const instances = [];

  items.forEach(item => {
    const instance = makeSwipeable(item, actionConfig);
    instances.push(instance);
  });

  return {
    resetAll: () => instances.forEach(inst => inst.reset()),
    destroy: () => instances.forEach(inst => inst.destroy())
  };
}

// ============================================================
// PULL-TO-REFRESH
// ============================================================

/**
 * Initialize pull-to-refresh functionality
 * @param {HTMLElement} container - Scrollable container
 * @param {Function} onRefresh - Async callback to refresh content
 * @param {Object} options - Configuration overrides
 */
function initPullToRefresh(container, onRefresh, options = {}) {
  const config = { ...GESTURE_CONFIG.pullToRefresh, ...options };

  if (!container.classList.contains('pull-to-refresh-container')) {
    container.classList.add('pull-to-refresh-container');
  }

  // Create indicator if it doesn't exist
  let indicator = container.querySelector('.pull-to-refresh-indicator');
  if (!indicator) {
    indicator = document.createElement('div');
    indicator.className = 'pull-to-refresh-indicator';
    indicator.innerHTML = `
      <div class="pull-to-refresh-icon">↓</div>
      <div class="pull-to-refresh-spinner"></div>
    `;
    container.insertBefore(indicator, container.firstChild);
  }

  const icon = indicator.querySelector('.pull-to-refresh-icon');

  let startY = 0;
  let currentY = 0;
  let isPulling = false;
  let isRefreshing = false;

  function handleTouchStart(e) {
    if (container.scrollTop === 0 && !isRefreshing) {
      startY = e.touches[0].clientY;
      isPulling = true;
    }
  }

  function handleTouchMove(e) {
    if (!isPulling || isRefreshing) return;

    currentY = e.touches[0].clientY;
    const deltaY = currentY - startY;

    if (deltaY > 0) {
      e.preventDefault();

      // Apply resistance
      const pullDistance = Math.min(deltaY / config.resistance, config.maxPull);
      container.style.transform = `translateY(${pullDistance}px)`;

      // Update indicator
      const rotation = (pullDistance / config.threshold) * 180;
      icon.style.transform = `rotate(${rotation}deg)`;

      // Add pulling class when threshold reached
      if (pullDistance >= config.threshold) {
        container.classList.add('pulling');
        triggerHaptic('light');
      } else {
        container.classList.remove('pulling');
      }
    }
  }

  async function handleTouchEnd() {
    if (!isPulling || isRefreshing) return;
    isPulling = false;

    const deltaY = currentY - startY;
    const pullDistance = deltaY / config.resistance;

    if (pullDistance >= config.threshold) {
      // Trigger refresh
      isRefreshing = true;
      container.classList.add('refreshing');
      container.classList.remove('pulling');
      container.style.transform = `translateY(${config.threshold}px)`;

      triggerHaptic('medium');

      try {
        await onRefresh();
      } catch (error) {
        console.error('Pull-to-refresh error:', error);
      } finally {
        // Snap back
        setTimeout(() => {
          container.style.transition = 'transform 300ms cubic-bezier(0.2, 0, 0, 1)';
          container.style.transform = '';
          container.classList.remove('refreshing');

          setTimeout(() => {
            container.style.transition = '';
            isRefreshing = false;
          }, 300);
        }, 500);
      }
    } else {
      // Snap back without refresh
      container.style.transition = 'transform 200ms cubic-bezier(0.2, 0, 0, 1)';
      container.style.transform = '';
      container.classList.remove('pulling');

      setTimeout(() => {
        container.style.transition = '';
      }, 200);
    }
  }

  container.addEventListener('touchstart', handleTouchStart, { passive: false });
  container.addEventListener('touchmove', handleTouchMove, { passive: false });
  container.addEventListener('touchend', handleTouchEnd, { passive: true });

  return {
    destroy: () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      indicator.remove();
    }
  };
}

// ============================================================
// LONG-PRESS
// ============================================================

/**
 * Initialize long-press detection
 * @param {HTMLElement} element - Element to detect long-press on
 * @param {Function} onLongPress - Callback when long-press is detected
 * @param {Object} options - Configuration overrides
 */
function initLongPress(element, onLongPress, options = {}) {
  const config = { ...GESTURE_CONFIG.longPress, ...options };

  let pressTimer = null;
  let startX = 0;
  let startY = 0;
  let progressIndicator = null;

  function createProgressIndicator() {
    if (!progressIndicator) {
      progressIndicator = document.createElement('div');
      progressIndicator.className = 'long-press-progress';
      element.appendChild(progressIndicator);
    }
    progressIndicator.style.animationDuration = `${config.duration}ms`;
    return progressIndicator;
  }

  function handleTouchStart(e) {
    const touch = e.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;

    element.classList.add('pressing');
    const indicator = createProgressIndicator();
    indicator.classList.add('active');

    pressTimer = setTimeout(() => {
      triggerHaptic('heavy');
      element.classList.remove('pressing');
      element.classList.add('long-pressed');

      if (onLongPress) {
        onLongPress(element, e);
      }

      setTimeout(() => {
        element.classList.remove('long-pressed');
      }, 100);
    }, config.duration);
  }

  function handleTouchMove(e) {
    const touch = e.touches[0];
    const deltaX = Math.abs(touch.clientX - startX);
    const deltaY = Math.abs(touch.clientY - startY);

    // Cancel if moved too much
    if (deltaX > config.moveThreshold || deltaY > config.moveThreshold) {
      cancelPress();
    }
  }

  function handleTouchEnd() {
    cancelPress();
  }

  function cancelPress() {
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
    element.classList.remove('pressing');
    if (progressIndicator) {
      progressIndicator.classList.remove('active');
    }
  }

  element.addEventListener('touchstart', handleTouchStart, { passive: true });
  element.addEventListener('touchmove', handleTouchMove, { passive: true });
  element.addEventListener('touchend', handleTouchEnd, { passive: true });
  element.addEventListener('touchcancel', handleTouchEnd, { passive: true });

  return {
    destroy: () => {
      cancelPress();
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
      element.removeEventListener('touchcancel', handleTouchEnd);
      if (progressIndicator) {
        progressIndicator.remove();
      }
    }
  };
}

// ============================================================
// CONTEXT MENU
// ============================================================

/**
 * Show context menu at touch position
 * @param {Object} options - { items: [{ label, icon, callback }], position: { x, y } }
 */
function showContextMenu(options = {}) {
  const { items = [], position = { x: 0, y: 0 } } = options;

  // Remove existing context menu
  hideContextMenu();

  const menu = document.createElement('div');
  menu.className = 'context-menu';
  menu.id = 'active-context-menu';

  items.forEach(item => {
    const menuItem = document.createElement('button');
    menuItem.className = `context-menu-item ${item.destructive ? 'destructive' : ''}`;
    menuItem.innerHTML = `
      ${item.icon ? `<span class="context-menu-icon">${item.icon}</span>` : ''}
      <span class="context-menu-label">${item.label}</span>
    `;
    menuItem.addEventListener('click', () => {
      if (item.callback) item.callback();
      hideContextMenu();
    });
    menu.appendChild(menuItem);
  });

  document.body.appendChild(menu);

  // Position the menu
  const menuRect = menu.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  let x = position.x;
  let y = position.y;

  // Adjust position to keep menu in viewport
  if (x + menuRect.width > viewportWidth) {
    x = viewportWidth - menuRect.width - 16;
  }
  if (y + menuRect.height > viewportHeight) {
    y = viewportHeight - menuRect.height - 16;
  }

  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;

  // Show menu with animation
  setTimeout(() => {
    menu.classList.add('show');
  }, 10);

  // Close on outside click
  setTimeout(() => {
    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
  }, 100);

  function handleOutsideClick(e) {
    if (!menu.contains(e.target)) {
      hideContextMenu();
    }
  }

  triggerHaptic('medium');

  return menu;
}

/**
 * Hide active context menu
 */
function hideContextMenu() {
  const menu = document.getElementById('active-context-menu');
  if (menu) {
    menu.classList.remove('show');
    setTimeout(() => menu.remove(), 150);
  }
}

// ============================================================
// BOTTOM SHEET
// ============================================================

/**
 * Initialize bottom sheet with drag-to-dismiss
 * @param {HTMLElement} sheet - Bottom sheet element
 * @param {Object} options - Configuration
 */
function initBottomSheet(sheet, options = {}) {
  const config = { ...GESTURE_CONFIG.bottomSheet, ...options };

  if (!sheet.classList.contains('bottom-sheet')) {
    sheet.classList.add('bottom-sheet');
  }

  // Create drag handle if it doesn't exist
  let handle = sheet.querySelector('.bottom-sheet-handle');
  if (!handle) {
    handle = document.createElement('div');
    handle.className = 'bottom-sheet-handle';
    sheet.insertBefore(handle, sheet.firstChild);
  }

  let startY = 0;
  let currentY = 0;
  let isDragging = false;
  let sheetHeight = 0;

  function handleTouchStart(e) {
    startY = e.touches[0].clientY;
    currentY = startY;
    isDragging = true;
    sheetHeight = sheet.offsetHeight;
    sheet.style.transition = 'none';
  }

  function handleTouchMove(e) {
    if (!isDragging) return;

    currentY = e.touches[0].clientY;
    const deltaY = currentY - startY;

    // Only allow downward drag
    if (deltaY > 0) {
      sheet.style.transform = `translateY(${deltaY}px)`;
      e.preventDefault();
    }
  }

  function handleTouchEnd() {
    if (!isDragging) return;
    isDragging = false;

    const deltaY = currentY - startY;
    const velocity = deltaY / sheetHeight;

    sheet.style.transition = '';

    if (deltaY > config.swipeThreshold || velocity > config.velocityThreshold) {
      // Dismiss sheet
      closeBottomSheet(sheet);
    } else {
      // Snap back
      sheet.style.transform = '';
    }
  }

  handle.addEventListener('touchstart', handleTouchStart, { passive: false });
  handle.addEventListener('touchmove', handleTouchMove, { passive: false });
  handle.addEventListener('touchend', handleTouchEnd, { passive: true });

  return {
    destroy: () => {
      handle.removeEventListener('touchstart', handleTouchStart);
      handle.removeEventListener('touchmove', handleTouchMove);
      handle.removeEventListener('touchend', handleTouchEnd);
    }
  };
}

/**
 * Open bottom sheet
 */
function openBottomSheet(sheet) {
  // Create backdrop
  let backdrop = document.getElementById('bottom-sheet-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'bottom-sheet-backdrop';
    backdrop.className = 'bottom-sheet-backdrop';
    backdrop.addEventListener('click', () => closeBottomSheet(sheet));
    document.body.appendChild(backdrop);
  }

  setTimeout(() => backdrop.classList.add('show'), 10);

  sheet.classList.add('open');
  document.body.style.overflow = 'hidden';

  triggerHaptic('light');
}

/**
 * Close bottom sheet
 */
function closeBottomSheet(sheet) {
  const backdrop = document.getElementById('bottom-sheet-backdrop');

  if (backdrop) {
    backdrop.classList.remove('show');
    setTimeout(() => backdrop.remove(), 200);
  }

  sheet.classList.remove('open');
  sheet.style.transform = '';
  document.body.style.overflow = '';

  triggerHaptic('light');
}

// ============================================================
// DRAG AND DROP
// ============================================================

/**
 * Initialize drag and drop functionality
 * @param {HTMLElement} draggable - Element to make draggable
 * @param {Object} options - { onDragStart, onDragMove, onDragEnd, dropZones }
 */
function initDragDrop(draggable, options = {}) {
  const {
    onDragStart,
    onDragMove,
    onDragEnd,
    dropZones = []
  } = options;

  let startX = 0;
  let startY = 0;
  let offsetX = 0;
  let offsetY = 0;
  let isDragging = false;
  let clone = null;

  function handleTouchStart(e) {
    const touch = e.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;

    const rect = draggable.getBoundingClientRect();
    offsetX = startX - rect.left;
    offsetY = startY - rect.top;

    // Create dragging clone
    clone = draggable.cloneNode(true);
    clone.classList.add('dragging');
    clone.style.position = 'fixed';
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.left = `${rect.left}px`;
    clone.style.top = `${rect.top}px`;
    clone.style.zIndex = '9999';
    clone.style.pointerEvents = 'none';
    document.body.appendChild(clone);

    draggable.classList.add('drag-source');
    isDragging = true;

    if (onDragStart) {
      onDragStart(draggable, { x: startX, y: startY });
    }

    triggerHaptic('light');
  }

  function handleTouchMove(e) {
    if (!isDragging || !clone) return;

    const touch = e.touches[0];
    const x = touch.clientX - offsetX;
    const y = touch.clientY - offsetY;

    clone.style.left = `${x}px`;
    clone.style.top = `${y}px`;

    // Check drop zones
    dropZones.forEach(zone => {
      const rect = zone.getBoundingClientRect();
      const isOver = (
        touch.clientX >= rect.left &&
        touch.clientX <= rect.right &&
        touch.clientY >= rect.top &&
        touch.clientY <= rect.bottom
      );

      if (isOver) {
        zone.classList.add('drag-over');
      } else {
        zone.classList.remove('drag-over');
      }
    });

    if (onDragMove) {
      onDragMove(draggable, { x: touch.clientX, y: touch.clientY });
    }

    e.preventDefault();
  }

  function handleTouchEnd(e) {
    if (!isDragging) return;
    isDragging = false;

    const touch = e.changedTouches[0];
    let droppedOnZone = null;

    // Find drop zone
    dropZones.forEach(zone => {
      const rect = zone.getBoundingClientRect();
      const isOver = (
        touch.clientX >= rect.left &&
        touch.clientX <= rect.right &&
        touch.clientY >= rect.top &&
        touch.clientY <= rect.bottom
      );

      if (isOver) {
        droppedOnZone = zone;
        triggerHaptic('medium');
      }

      zone.classList.remove('drag-over');
    });

    // Remove clone
    if (clone) {
      clone.remove();
      clone = null;
    }

    draggable.classList.remove('drag-source');

    if (onDragEnd) {
      onDragEnd(draggable, {
        x: touch.clientX,
        y: touch.clientY,
        dropZone: droppedOnZone
      });
    }
  }

  draggable.addEventListener('touchstart', handleTouchStart, { passive: false });
  draggable.addEventListener('touchmove', handleTouchMove, { passive: false });
  draggable.addEventListener('touchend', handleTouchEnd, { passive: true });

  return {
    destroy: () => {
      draggable.removeEventListener('touchstart', handleTouchStart);
      draggable.removeEventListener('touchmove', handleTouchMove);
      draggable.removeEventListener('touchend', handleTouchEnd);
      if (clone) {
        clone.remove();
      }
    }
  };
}

// ============================================================
// AUTO-INITIALIZATION
// ============================================================

/**
 * Auto-initialize touch gestures on DOM ready
 */
function autoInitTouchGestures() {
  // Initialize swipeable items
  document.querySelectorAll('.swipeable').forEach(item => {
    // Check for data-swipe-actions attribute
    const actionsData = item.dataset.swipeActions;
    if (actionsData) {
      try {
        const actions = JSON.parse(actionsData);
        makeSwipeable(item, { actions });
      } catch (e) {
        console.error('Invalid swipe actions data:', e);
      }
    } else {
      // Default delete action
      makeSwipeable(item, {
        actions: [
          {
            label: 'Delete',
            icon: '🗑️',
            class: 'swipe-action-delete',
            callback: (el) => el.remove()
          }
        ]
      });
    }
  });

  // Initialize long-press elements
  document.querySelectorAll('.long-pressable').forEach(element => {
    initLongPress(element, (el) => {
      // Default: show context menu
      const menuItems = el.dataset.contextMenu;
      if (menuItems) {
        try {
          const items = JSON.parse(menuItems);
          const rect = el.getBoundingClientRect();
          showContextMenu({
            items,
            position: { x: rect.left, y: rect.bottom + 8 }
          });
        } catch (e) {
          console.error('Invalid context menu data:', e);
        }
      }
    });
  });

  // Initialize bottom sheets
  document.querySelectorAll('.bottom-sheet').forEach(sheet => {
    initBottomSheet(sheet);
  });
}

// Auto-init on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', autoInitTouchGestures);
} else {
  autoInitTouchGestures();
}

// ============================================================
// EXPORTS
// ============================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    // Configuration
    GESTURE_CONFIG,

    // Haptics
    triggerHaptic,

    // Swipe gestures
    initSwipeGesture,
    makeSwipeable,
    initSwipeableList,

    // Pull-to-refresh
    initPullToRefresh,

    // Long-press
    initLongPress,

    // Context menu
    showContextMenu,
    hideContextMenu,

    // Bottom sheet
    initBottomSheet,
    openBottomSheet,
    closeBottomSheet,

    // Drag and drop
    initDragDrop,

    // Auto-init
    autoInitTouchGestures
  };
}
