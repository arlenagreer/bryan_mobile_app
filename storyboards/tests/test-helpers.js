// test-helpers.js - Shared Test Utilities and Helper Functions
// Reusable functions for integration tests across all flows

const { expect } = require('@playwright/test');

/**
 * Grant all required permissions for the app
 * @param {import('@playwright/test').BrowserContext} context - Playwright browser context
 */
async function grantAllPermissions(context) {
  await context.grantPermissions([
    'camera',
    'geolocation',
    'notifications',
    'microphone', // For potential video calls feature
  ]);

  await context.setGeolocation({
    latitude: 37.7749,
    longitude: -122.4194,
    accuracy: 100,
  });
}

/**
 * Complete the Splash → Permissions flow (common start to many tests)
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {import('@playwright/test').BrowserContext} context - Playwright browser context
 */
async function completeSplashAndPermissions(page, context) {
  await grantAllPermissions(context);

  // Navigate to splash
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Snap. Discover. Connect.');
  await page.click('button:has-text("Get Started")');

  // Permissions screen
  await expect(page).toHaveURL('/permissions');

  // Grant camera permission
  await page.click('.permission-card:has-text("Camera") button:has-text("Allow")');
  await expect(page.locator('.permission-card:has-text("Camera") .checkmark')).toBeVisible();

  // Grant location permission
  await page.click('.permission-card:has-text("Location") button:has-text("Allow")');
  await expect(page.locator('.permission-card:has-text("Location") .checkmark')).toBeVisible();

  // Continue
  await page.click('button:has-text("Continue")');
}

/**
 * Simulate contractor image capture
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {Object} options - Capture options
 * @param {string} options.imageData - Base64 image data (optional)
 * @param {string} options.quality - Image quality: 'high', 'medium', 'low' (default: 'high')
 * @param {boolean} options.readable - Whether image has readable text (default: true)
 */
async function simulateCapture(page, options = {}) {
  const {
    imageData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    quality = 'high',
    readable = true,
  } = options;

  await page.evaluate(
    ({ imageData, quality, readable }) => {
      window.dispatchEvent(
        new CustomEvent('auto-capture', {
          detail: { imageData, quality, readable },
        })
      );
    },
    { imageData, quality, readable }
  );
}

/**
 * Complete the camera capture and scanning flow
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {Object} options - Capture options (same as simulateCapture)
 */
async function completeCameraAndScanning(page, options = {}) {
  await expect(page).toHaveURL('/camera-capture');
  await expect(page.locator('.viewfinder')).toBeVisible();

  await simulateCapture(page, options);

  // Wait for scanning
  await expect(page).toHaveURL('/scanning');
  await expect(page.locator('.progress-steps')).toBeVisible();

  // Wait for all scanning steps to complete
  await page.waitForSelector('.step:has-text("OCR").completed', { timeout: 5000 });
  await page.waitForSelector('.step:has-text("Enrich").completed', { timeout: 5000 });
  await page.waitForSelector('.step:has-text("Match").completed', { timeout: 5000 });
}

/**
 * Fill and save Parse Review screen
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {Object} edits - Optional field edits { company: 'ABC Roofing', phone: '555-123-4567', ... }
 */
async function completeParseReview(page, edits = {}) {
  await expect(page).toHaveURL('/parse-review');
  await expect(page.locator('.field-list')).toBeVisible();

  // Apply edits if provided
  for (const [fieldName, value] of Object.entries(edits)) {
    const fieldSelector = `.field:has-text("${fieldName}")`;
    await page.click(`${fieldSelector} .edit-icon`);
    await page.fill(`${fieldSelector} input`, value);
    await page.click(`${fieldSelector} .save-icon`);
  }

  // Save
  await page.click('button:has-text("Save")');
}

/**
 * Complete full Flow 1 (Contractor Discovery) up to specified screen
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {import('@playwright/test').BrowserContext} context - Playwright browser context
 * @param {string} stopAt - Screen to stop at: 'profile', 'messaging' (default: 'profile')
 */
async function completeFlow1(page, context, stopAt = 'profile') {
  await completeSplashAndPermissions(page, context);
  await completeCameraAndScanning(page);
  await completeParseReview(page);

  // Now on Contractor Profile
  await expect(page).toHaveURL(/\/contractor\/\w+/);
  await expect(page.locator('.profile-header')).toBeVisible();

  if (stopAt === 'messaging') {
    await page.click('.btn-message');
    await expect(page).toHaveURL(/\/messaging\/\w+/);
  }
}

/**
 * Complete Post Job Wizard (Flow 2)
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {Object} jobData - Job posting data
 */
async function completeJobPosting(page, jobData = {}) {
  const {
    category = 'Roofing',
    description = 'Need roof repair for leak above master bedroom. Water stain visible on ceiling.',
    photos = 0, // Number of photos to add
    budget = 1500,
    timeframe = 'Within 1 week',
  } = jobData;

  // Navigate to Post Job Wizard (assumes we're on Home Feed)
  await page.click('text=Post a Job');
  await expect(page).toHaveURL('/post-job');

  // Step 1: Category
  await page.click(`.category-tile:has-text("${category}")`);
  await expect(page.locator(`.category-tile:has-text("${category}").selected`)).toBeVisible();
  await page.click('button:has-text("Next")');

  // Step 2: Describe
  await page.fill('textarea[placeholder*="Describe"]', description);
  await page.click('button:has-text("Next")');

  // Step 3: Photos
  if (photos > 0) {
    // Mock file upload
    const fileInput = page.locator('input[type="file"]');
    const files = Array.from({ length: photos }, (_, i) => ({
      name: `photo-${i + 1}.jpg`,
      mimeType: 'image/jpeg',
      buffer: Buffer.from('fake-image-data'),
    }));
    await fileInput.setInputFiles(files);
    await expect(page.locator('.photo-thumbnail')).toHaveCount(photos);
  } else {
    await page.click('button:has-text("Skip")');
  }
  await page.click('button:has-text("Next")');

  // Step 4: Budget
  await page.locator('.budget-slider').fill(budget.toString());
  await expect(page.locator('.budget-value')).toContainText(`$${budget}`);
  await page.click('button:has-text("Next")');

  // Step 5: Timing & Location
  await page.click(`.timeframe-option:has-text("${timeframe}")`);
  await expect(page.locator(`.timeframe-option:has-text("${timeframe}").selected`)).toBeVisible();

  // Location should be auto-filled from geolocation permission
  await expect(page.locator('.location-field')).not.toBeEmpty();

  await page.click('button:has-text("Submit Job")');

  // Wait for matching
  await expect(page.locator('.loading-state:has-text("Finding matches")')).toBeVisible();
  await page.waitForURL('/match-results');
}

/**
 * Navigate to screen by deep link (bypassing normal flow)
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} screenPath - Path to navigate to (e.g., '/contractor/ABC123')
 */
async function navigateToScreen(page, screenPath) {
  await page.goto(screenPath);
  await page.waitForLoadState('networkidle');
}

/**
 * Wait for screen transition with animation
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} expectedURL - Expected URL pattern (can be string or regex)
 * @param {number} timeout - Timeout in milliseconds (default: 5000)
 */
async function waitForScreenTransition(page, expectedURL, timeout = 5000) {
  await page.waitForURL(expectedURL, { timeout });
  // Wait for any transition animations to complete
  await page.waitForTimeout(300); // Max transition time from design-tokens.json
}

/**
 * Verify accessibility of current screen
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} screenName - Name of screen for reporting
 */
async function verifyAccessibility(page, screenName) {
  // Inject axe-core for accessibility testing
  await injectAxe(page);
  const results = await checkA11y(page);

  // Assert no violations
  expect(results.violations).toHaveLength(0);

  // Log results
  if (results.violations.length > 0) {
    console.error(`Accessibility violations on ${screenName}:`);
    results.violations.forEach((violation) => {
      console.error(`  - ${violation.id}: ${violation.description}`);
      console.error(`    Impact: ${violation.impact}`);
      console.error(`    Elements affected: ${violation.nodes.length}`);
    });
  }
}

/**
 * Inject axe-core library for accessibility testing
 * @param {import('@playwright/test').Page} page - Playwright page object
 */
async function injectAxe(page) {
  await page.addScriptTag({
    url: 'https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.7.2/axe.min.js',
  });
}

/**
 * Run axe accessibility checks
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {Object} options - Axe options
 * @returns {Promise<Object>} - Axe results
 */
async function checkA11y(page, options = {}) {
  return await page.evaluate((opts) => {
    return window.axe.run(opts);
  }, options);
}

/**
 * Verify Core Web Vitals performance metrics
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {Object} thresholds - Performance thresholds { lcp: 2000, fid: 75, cls: 0.05 }
 */
async function verifyPerformance(page, thresholds = {}) {
  const { lcp = 2000, fid = 75, cls = 0.05 } = thresholds;

  const metrics = await page.evaluate(() => {
    return new Promise((resolve) => {
      const results = { lcp: null, fid: null, cls: null };

      // LCP
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        results.lcp = lastEntry.renderTime || lastEntry.loadTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });

      // FID
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        results.fid = entries[0].processingStart - entries[0].startTime;
      }).observe({ type: 'first-input', buffered: true });

      // CLS
      new PerformanceObserver((list) => {
        let clsValue = 0;
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        }
        results.cls = clsValue;
      }).observe({ type: 'layout-shift', buffered: true });

      // Wait 3 seconds for metrics to stabilize
      setTimeout(() => resolve(results), 3000);
    });
  });

  // Assert thresholds
  if (metrics.lcp !== null) {
    expect(metrics.lcp).toBeLessThan(lcp);
  }
  if (metrics.fid !== null) {
    expect(metrics.fid).toBeLessThan(fid);
  }
  if (metrics.cls !== null) {
    expect(metrics.cls).toBeLessThan(cls);
  }

  return metrics;
}

/**
 * Mock API response for testing
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} url - URL pattern to intercept
 * @param {Object} responseData - Mock response data
 * @param {number} status - HTTP status code (default: 200)
 */
async function mockApiResponse(page, url, responseData, status = 200) {
  await page.route(url, (route) => {
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(responseData),
    });
  });
}

/**
 * Set network conditions (throttling)
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} profile - Network profile: 'offline', 'slow-3g', 'fast-3g', '4g', 'wifi' (default: 'wifi')
 */
async function setNetworkConditions(page, profile = 'wifi') {
  const profiles = {
    offline: { offline: true },
    'slow-3g': {
      offline: false,
      downloadThroughput: (50 * 1024) / 8, // 50kb/s
      uploadThroughput: (50 * 1024) / 8,
      latency: 2000, // 2s
    },
    'fast-3g': {
      offline: false,
      downloadThroughput: (1.6 * 1024 * 1024) / 8, // 1.6Mbps
      uploadThroughput: (750 * 1024) / 8, // 750kbps
      latency: 562.5,
    },
    '4g': {
      offline: false,
      downloadThroughput: (4 * 1024 * 1024) / 8, // 4Mbps
      uploadThroughput: (3 * 1024 * 1024) / 8, // 3Mbps
      latency: 20,
    },
    wifi: {
      offline: false,
      downloadThroughput: -1, // Unlimited
      uploadThroughput: -1,
      latency: 0,
    },
  };

  const conditions = profiles[profile];
  if (!conditions) {
    throw new Error(`Unknown network profile: ${profile}`);
  }

  const context = page.context();
  await context.route('**/*', (route) => {
    if (conditions.offline) {
      route.abort();
    } else {
      // Simulate latency
      setTimeout(() => route.continue(), conditions.latency || 0);
    }
  });
}

/**
 * Take a screenshot with custom name
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} name - Screenshot filename (without extension)
 */
async function takeScreenshot(page, name) {
  await page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
}

/**
 * Wait for service worker to be registered and active
 * @param {import('@playwright/test').Page} page - Playwright page object
 */
async function waitForServiceWorker(page) {
  await page.evaluate(() => {
    return new Promise((resolve) => {
      if (navigator.serviceWorker.controller) {
        resolve();
      } else {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          resolve();
        });
      }
    });
  });
}

/**
 * Clear all service worker caches
 * @param {import('@playwright/test').Page} page - Playwright page object
 */
async function clearServiceWorkerCaches(page) {
  await page.evaluate(() => {
    return window.swDebug?.clearCaches();
  });
}

/**
 * Verify element has minimum touch target size (44x44px per WCAG)
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} selector - Element selector
 */
async function verifyTouchTargetSize(page, selector) {
  const box = await page.locator(selector).boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
}

/**
 * Verify color contrast ratio meets WCAG AA standards
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} selector - Element selector
 * @param {number} minRatio - Minimum contrast ratio (4.5 for text, 3 for UI elements)
 */
async function verifyColorContrast(page, selector, minRatio = 4.5) {
  const contrast = await page.evaluate(
    ({ selector }) => {
      const element = document.querySelector(selector);
      const computedStyle = window.getComputedStyle(element);
      const color = computedStyle.color;
      const bgColor = computedStyle.backgroundColor;

      // Helper to convert RGB to luminance
      const getLuminance = (rgb) => {
        const [r, g, b] = rgb.match(/\d+/g).map(Number);
        const rsRGB = r / 255;
        const gsRGB = g / 255;
        const bsRGB = b / 255;

        const rLinear = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
        const gLinear = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
        const bLinear = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

        return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
      };

      const l1 = getLuminance(color);
      const l2 = getLuminance(bgColor);

      const lighter = Math.max(l1, l2);
      const darker = Math.min(l1, l2);

      return (lighter + 0.05) / (darker + 0.05);
    },
    { selector }
  );

  expect(contrast).toBeGreaterThanOrEqual(minRatio);
}

/**
 * Simulate offline/online transitions
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {boolean} isOnline - Set to false to go offline, true to go online
 */
async function setOnlineStatus(page, isOnline) {
  await page.evaluate((online) => {
    if (online) {
      window.dispatchEvent(new Event('online'));
    } else {
      window.dispatchEvent(new Event('offline'));
    }
  }, isOnline);
}

/**
 * Verify localStorage data persistence
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} key - localStorage key
 * @param {*} expectedValue - Expected value (will be JSON stringified)
 */
async function verifyLocalStorage(page, key, expectedValue) {
  const value = await page.evaluate((k) => {
    return localStorage.getItem(k);
  }, key);

  if (expectedValue !== null && typeof expectedValue === 'object') {
    expect(JSON.parse(value)).toEqual(expectedValue);
  } else {
    expect(value).toBe(expectedValue);
  }
}

/**
 * Clear all localStorage data
 * @param {import('@playwright/test').Page} page - Playwright page object
 */
async function clearLocalStorage(page) {
  await page.evaluate(() => {
    localStorage.clear();
  });
}

/**
 * Measure and log page load time
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @returns {Promise<number>} - Load time in milliseconds
 */
async function measurePageLoadTime(page) {
  const loadTime = await page.evaluate(() => {
    const perfData = performance.getEntriesByType('navigation')[0];
    return perfData.loadEventEnd - perfData.fetchStart;
  });

  console.log(`Page load time: ${loadTime}ms`);
  return loadTime;
}

/**
 * Wait for all images to load
 * @param {import('@playwright/test').Page} page - Playwright page object
 */
async function waitForImages(page) {
  await page.evaluate(() => {
    return Promise.all(
      Array.from(document.images)
        .filter((img) => !img.complete)
        .map(
          (img) =>
            new Promise((resolve) => {
              img.onload = img.onerror = resolve;
            })
        )
    );
  });
}

module.exports = {
  grantAllPermissions,
  completeSplashAndPermissions,
  simulateCapture,
  completeCameraAndScanning,
  completeParseReview,
  completeFlow1,
  completeJobPosting,
  navigateToScreen,
  waitForScreenTransition,
  verifyAccessibility,
  injectAxe,
  checkA11y,
  verifyPerformance,
  mockApiResponse,
  setNetworkConditions,
  takeScreenshot,
  waitForServiceWorker,
  clearServiceWorkerCaches,
  verifyTouchTargetSize,
  verifyColorContrast,
  setOnlineStatus,
  verifyLocalStorage,
  clearLocalStorage,
  measurePageLoadTime,
  waitForImages,
};
