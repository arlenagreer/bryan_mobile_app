/**
 * Service Worker Registration Helper
 *
 * Handles service worker registration, updates, and lifecycle management.
 * Include this file in your main HTML to enable offline functionality.
 *
 * Usage:
 *   <script src="/sw-register.js"></script>
 *
 * Or import in your main JavaScript:
 *   import './sw-register.js';
 */

(function() {
  'use strict';

  // ============================================================================
  // Configuration
  // ============================================================================

  const CONFIG = {
    serviceWorkerPath: '/service-worker.js',
    scope: '/',
    updateCheckInterval: 60 * 60 * 1000, // Check for updates every hour
    enableNotifications: true,
    enableAutoUpdate: true
  };

  // ============================================================================
  // Service Worker Registration
  // ============================================================================

  /**
   * Register service worker if supported
   */
  async function registerServiceWorker() {
    // Check browser support
    if (!('serviceWorker' in navigator)) {
      console.log('[SW Register] Service workers not supported');
      return;
    }

    try {
      // Register service worker
      const registration = await navigator.serviceWorker.register(
        CONFIG.serviceWorkerPath,
        { scope: CONFIG.scope }
      );

      console.log('[SW Register] Service worker registered successfully');
      console.log('[SW Register] Scope:', registration.scope);

      // Handle different registration states
      if (registration.installing) {
        console.log('[SW Register] Service worker installing...');
        trackProgress(registration.installing);
      } else if (registration.waiting) {
        console.log('[SW Register] Service worker waiting to activate');
        showUpdateNotification(registration);
      } else if (registration.active) {
        console.log('[SW Register] Service worker active');
      }

      // Listen for updates
      registration.addEventListener('updatefound', () => {
        console.log('[SW Register] Service worker update found');
        const newWorker = registration.installing;
        trackProgress(newWorker);

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            console.log('[SW Register] New service worker ready');
            showUpdateNotification(registration);
          }
        });
      });

      // Periodic update checks
      if (CONFIG.updateCheckInterval) {
        setInterval(() => {
          registration.update();
        }, CONFIG.updateCheckInterval);
      }

      // Listen for messages from service worker
      navigator.serviceWorker.addEventListener('message', handleMessage);

      // Listen for controller change (new service worker activated)
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('[SW Register] Controller changed, reloading page...');
        if (CONFIG.enableAutoUpdate) {
          window.location.reload();
        }
      });

      return registration;

    } catch (error) {
      console.error('[SW Register] Registration failed:', error);
    }
  }

  /**
   * Track service worker installation progress
   */
  function trackProgress(worker) {
    worker.addEventListener('statechange', () => {
      console.log('[SW Register] State changed to:', worker.state);

      switch (worker.state) {
        case 'installing':
          showNotification('Installing updates...', 'info');
          break;
        case 'installed':
          showNotification('Updates installed, ready to activate', 'success');
          break;
        case 'activating':
          showNotification('Activating updates...', 'info');
          break;
        case 'activated':
          showNotification('App is ready to work offline!', 'success');
          break;
        case 'redundant':
          console.log('[SW Register] Service worker became redundant');
          break;
      }
    });
  }

  /**
   * Show update notification to user
   */
  function showUpdateNotification(registration) {
    if (!CONFIG.enableNotifications) return;

    const notification = createNotificationElement(
      'Update Available',
      'A new version of the app is available. Click to update.',
      'primary',
      [
        {
          text: 'Update Now',
          primary: true,
          onClick: () => {
            skipWaiting(registration);
            notification.remove();
          }
        },
        {
          text: 'Later',
          onClick: () => {
            notification.remove();
          }
        }
      ]
    );

    document.body.appendChild(notification);
  }

  /**
   * Tell waiting service worker to skip waiting and activate
   */
  function skipWaiting(registration) {
    if (!registration.waiting) return;

    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
  }

  /**
   * Handle messages from service worker
   */
  function handleMessage(event) {
    const { type, data } = event.data;

    switch (type) {
      case 'CACHE_UPDATED':
        console.log('[SW Register] Cache updated:', data);
        break;

      case 'OFFLINE':
        showNotification('You are offline. Some features may be unavailable.', 'warning');
        break;

      case 'ONLINE':
        showNotification('You are back online!', 'success');
        break;

      default:
        console.log('[SW Register] Unknown message type:', type);
    }
  }

  // ============================================================================
  // Notification UI
  // ============================================================================

  /**
   * Show in-app notification
   */
  function showNotification(message, type = 'info', duration = 5000) {
    const notification = createNotificationElement(null, message, type);
    document.body.appendChild(notification);

    if (duration > 0) {
      setTimeout(() => {
        notification.remove();
      }, duration);
    }

    return notification;
  }

  /**
   * Create notification DOM element
   */
  function createNotificationElement(title, message, type, actions = null) {
    const notification = document.createElement('div');
    notification.className = `sw-notification sw-notification-${type}`;

    const colors = {
      info: '#3B82F6',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      primary: '#1E3A8A'
    };

    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      max-width: 400px;
      background: white;
      border-left: 4px solid ${colors[type] || colors.info};
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      padding: 16px;
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    `;

    let html = '';

    if (title) {
      html += `<div style="font-weight: 600; font-size: 16px; margin-bottom: 8px; color: #0F172A;">${title}</div>`;
    }

    html += `<div style="font-size: 14px; color: #64748B; margin-bottom: ${actions ? '12px' : '0'};">${message}</div>`;

    if (actions && actions.length > 0) {
      html += '<div style="display: flex; gap: 8px; justify-content: flex-end;">';
      actions.forEach(action => {
        const buttonStyle = action.primary
          ? `background: ${colors.primary}; color: white;`
          : `background: #F1F5F9; color: #475569;`;

        html += `
          <button
            data-action="${actions.indexOf(action)}"
            style="
              ${buttonStyle}
              border: none;
              border-radius: 6px;
              padding: 8px 16px;
              font-size: 14px;
              font-weight: 500;
              cursor: pointer;
            "
          >${action.text}</button>
        `;
      });
      html += '</div>';
    }

    notification.innerHTML = html;

    // Attach action click handlers
    if (actions) {
      actions.forEach((action, index) => {
        const button = notification.querySelector(`[data-action="${index}"]`);
        if (button && action.onClick) {
          button.addEventListener('click', action.onClick);
        }
      });
    }

    // Add CSS animation
    if (!document.getElementById('sw-notification-styles')) {
      const style = document.createElement('style');
      style.id = 'sw-notification-styles';
      style.textContent = `
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .sw-notification:hover {
          box-shadow: 0 6px 16px rgba(0,0,0,0.2);
        }

        @media (max-width: 767px) {
          .sw-notification {
            left: 12px;
            right: 12px;
            top: 12px;
            max-width: none;
          }
        }
      `;
      document.head.appendChild(style);
    }

    return notification;
  }

  // ============================================================================
  // Service Worker Management API
  // ============================================================================

  /**
   * Unregister service worker (for testing/debugging)
   */
  async function unregisterServiceWorker() {
    if (!('serviceWorker' in navigator)) return false;

    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      const unregistered = await registration.unregister();
      console.log('[SW Register] Service worker unregistered:', unregistered);
      return unregistered;
    }

    return false;
  }

  /**
   * Clear all caches (for testing/debugging)
   */
  async function clearAllCaches() {
    if (!('caches' in window)) return;

    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));

    console.log('[SW Register] All caches cleared');
  }

  /**
   * Get cache size information
   */
  async function getCacheInfo() {
    if (!('caches' in window)) return null;

    const cacheNames = await caches.keys();
    const info = [];

    for (const name of cacheNames) {
      const cache = await caches.open(name);
      const keys = await cache.keys();

      info.push({
        name,
        count: keys.length,
        urls: keys.map(request => request.url)
      });
    }

    return info;
  }

  // ============================================================================
  // Offline Detection
  // ============================================================================

  /**
   * Setup online/offline detection
   */
  function setupOfflineDetection() {
    window.addEventListener('online', () => {
      console.log('[SW Register] Connection restored');
      document.body.classList.remove('offline');
      document.body.classList.add('online');

      showNotification('Connection restored', 'success', 3000);

      // Notify service worker
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'ONLINE' });
      }
    });

    window.addEventListener('offline', () => {
      console.log('[SW Register] Connection lost');
      document.body.classList.remove('online');
      document.body.classList.add('offline');

      showNotification('You are offline', 'warning');

      // Notify service worker
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'OFFLINE' });
      }
    });

    // Set initial state
    if (navigator.onLine) {
      document.body.classList.add('online');
    } else {
      document.body.classList.add('offline');
    }
  }

  // ============================================================================
  // Initialize
  // ============================================================================

  /**
   * Initialize service worker and offline detection
   */
  function init() {
    // Wait for page to load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    console.log('[SW Register] Initializing...');

    // Register service worker
    registerServiceWorker();

    // Setup offline detection
    setupOfflineDetection();

    // Expose API for debugging
    window.swDebug = {
      unregister: unregisterServiceWorker,
      clearCaches: clearAllCaches,
      getCacheInfo: getCacheInfo,
      showNotification: showNotification
    };

    console.log('[SW Register] Initialization complete');
    console.log('[SW Register] Debug API available at window.swDebug');
  }

  // Start initialization
  init();

})();
