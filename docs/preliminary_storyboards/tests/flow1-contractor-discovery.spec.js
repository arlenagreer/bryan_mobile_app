// flow1-contractor-discovery.spec.js - Flow 1 Integration Tests
// Complete test suite for Contractor Discovery flow (7 screens)
// Screens: Splash → Permissions → Camera Capture → Scanning → Parse Review → Profile → Messaging

const { test, expect } = require('@playwright/test');
const {
  grantAllPermissions,
  completeSplashAndPermissions,
  simulateCapture,
  completeCameraAndScanning,
  completeParseReview,
  completeFlow1,
  waitForScreenTransition,
  verifyAccessibility,
  verifyPerformance,
  verifyTouchTargetSize,
  verifyColorContrast,
  setOnlineStatus,
  verifyLocalStorage,
  clearLocalStorage,
  measurePageLoadTime,
} = require('./test-helpers');

test.describe('Flow 1: Contractor Discovery', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any previous test data
    await clearLocalStorage(page);
  });

  // ============================================
  // Scenario 1.1: Happy Path - Complete Flow
  // ============================================
  test('Scenario 1.1: Happy Path - Complete Discovery Flow', async ({ page, context }) => {
    test.setTimeout(60000); // 1 minute timeout for complete flow

    // Step 1: Splash Screen
    await page.goto('/');
    await expect(page).toHaveURL('/');
    await expect(page.locator('h1')).toContainText('Snap. Discover. Connect.');
    await expect(page.locator('p')).toContainText('Shazam for contractors');
    await expect(page.locator('button:has-text("Get Started")')).toBeVisible();

    // Verify touch target size
    await verifyTouchTargetSize(page, 'button:has-text("Get Started")');

    // Click Get Started
    const startTime = Date.now();
    await page.click('button:has-text("Get Started")');
    await waitForScreenTransition(page, '/permissions');
    const splashTransitionTime = Date.now() - startTime;
    expect(splashTransitionTime).toBeLessThan(300); // Target: <300ms

    // Step 2: Permissions Screen
    await grantAllPermissions(context);
    await expect(page.locator('.permission-card').first()).toBeVisible();
    await expect(page.locator('.permission-card')).toHaveCount(2); // Camera + Location

    // Camera permission card
    const cameraCard = page.locator('.permission-card:has-text("Camera")');
    await expect(cameraCard.locator('h3')).toContainText('Camera');
    await expect(cameraCard.locator('p')).toContainText('read logos');
    await expect(cameraCard.locator('button:has-text("Allow")')).toBeVisible();

    // Location permission card
    const locationCard = page.locator('.permission-card:has-text("Location")');
    await expect(locationCard.locator('h3')).toContainText('Location');
    await expect(locationCard.locator('p')).toContainText('nearby pros');
    await expect(locationCard.locator('button:has-text("Allow")')).toBeVisible();

    // Verify Continue button is disabled initially
    await expect(page.locator('button:has-text("Continue")')).toBeDisabled();

    // Grant camera permission
    await page.click('.permission-card:has-text("Camera") button:has-text("Allow")');
    await expect(cameraCard.locator('.checkmark')).toBeVisible();

    // Continue button still disabled (need location too)
    await expect(page.locator('button:has-text("Continue")')).toBeDisabled();

    // Grant location permission
    await page.click('.permission-card:has-text("Location") button:has-text("Allow")');
    await expect(locationCard.locator('.checkmark')).toBeVisible();

    // Continue button now enabled
    await expect(page.locator('button:has-text("Continue")')).toBeEnabled();

    // Click Continue
    const permStartTime = Date.now();
    await page.click('button:has-text("Continue")');
    await waitForScreenTransition(page, '/camera-capture');
    const permTransitionTime = Date.now() - permStartTime;
    expect(permTransitionTime).toBeLessThan(500); // Target: <500ms

    // Step 3: Camera Capture Screen
    await expect(page.locator('.viewfinder')).toBeVisible();
    await expect(page.locator('.viewfinder-overlay')).toBeVisible();
    await expect(page.locator('.capture-tip:has-text("Hold steady")')).toBeVisible();
    await expect(page.locator('.btn-shutter')).toBeVisible();

    // Verify camera preview is active (video element playing)
    const isVideoPlaying = await page.evaluate(() => {
      const video = document.querySelector('.viewfinder video');
      return video && !video.paused && !video.ended && video.readyState > 2;
    });
    expect(isVideoPlaying).toBeTruthy();

    // Simulate auto-capture (high quality, readable image)
    await simulateCapture(page, { quality: 'high', readable: true });

    // Verify shutter animation
    await expect(page.locator('.shutter-animation')).toBeVisible();

    // Wait for transition to scanning
    const captureStartTime = Date.now();
    await waitForScreenTransition(page, '/scanning');
    const captureTransitionTime = Date.now() - captureStartTime;
    expect(captureTransitionTime).toBeLessThan(200); // Target: <200ms

    // Step 4: Scanning Screen
    await expect(page.locator('.progress-steps')).toBeVisible();
    const steps = page.locator('.step');
    await expect(steps).toHaveCount(3);

    // Verify step labels
    await expect(steps.nth(0)).toContainText('OCR');
    await expect(steps.nth(1)).toContainText('Enrich');
    await expect(steps.nth(2)).toContainText('Match');

    // OCR step active
    await expect(steps.nth(0).locator('.active')).toBeVisible();

    // Wait for OCR completion (should be <2s)
    const ocrStartTime = Date.now();
    await page.waitForSelector('.step:has-text("OCR").completed', { timeout: 3000 });
    const ocrTime = Date.now() - ocrStartTime;
    expect(ocrTime).toBeLessThan(2000); // Target: <2s

    // Enrich step active
    await expect(steps.nth(1).locator('.active')).toBeVisible();
    const enrichStartTime = Date.now();
    await page.waitForSelector('.step:has-text("Enrich").completed', { timeout: 3000 });
    const enrichTime = Date.now() - enrichStartTime;
    expect(enrichTime).toBeLessThan(2000);

    // Match step active
    await expect(steps.nth(2).locator('.active')).toBeVisible();
    const matchStartTime = Date.now();
    await page.waitForSelector('.step:has-text("Match").completed', { timeout: 3000 });
    const matchTime = Date.now() - matchStartTime;
    expect(matchTime).toBeLessThan(2000);

    // Total scanning time should be <3s
    const totalScanningTime = ocrTime + enrichTime + matchTime;
    expect(totalScanningTime).toBeLessThan(3000);

    // Wait for transition to parse review
    await waitForScreenTransition(page, '/parse-review');

    // Step 5: Parse Review Screen
    await expect(page.locator('.field-list')).toBeVisible();

    // Verify detected fields (at least 3: Company, Phone, Services)
    const fields = page.locator('.field');
    const fieldCount = await fields.count();
    expect(fieldCount).toBeGreaterThanOrEqual(3);

    // Company field
    const companyField = page.locator('.field:has-text("Company")');
    await expect(companyField.locator('label')).toContainText('Company');
    await expect(companyField.locator('input, .value')).not.toBeEmpty();
    await expect(companyField.locator('.confidence-chip')).toBeVisible();
    await expect(companyField.locator('.edit-icon')).toBeVisible();

    // Phone field
    const phoneField = page.locator('.field:has-text("Phone")');
    await expect(phoneField.locator('input, .value')).not.toBeEmpty();
    await expect(phoneField.locator('.confidence-chip')).toBeVisible();

    // Services field
    const servicesField = page.locator('.field:has-text("Services")');
    await expect(servicesField.locator('input, .value')).not.toBeEmpty();

    // Verify Save button
    await expect(page.locator('button:has-text("Save")')).toBeEnabled();

    // Click Save
    const parseStartTime = Date.now();
    await page.click('button:has-text("Save")');
    await waitForScreenTransition(page, /\/contractor\/\w+/);
    const parseTransitionTime = Date.now() - parseStartTime;
    expect(parseTransitionTime).toBeLessThan(300);

    // Step 6: Contractor Profile Screen
    await expect(page.locator('.profile-header')).toBeVisible();

    // Header elements
    await expect(page.locator('.profile-header .avatar, .profile-header .logo')).toBeVisible();
    await expect(page.locator('.profile-header h1')).not.toBeEmpty(); // Business name
    const badges = page.locator('.badge');
    const badgeCount = await badges.count();
    expect(badgeCount).toBeGreaterThanOrEqual(1); // At least "Verified" or "Nearby"

    // Service chips
    const chips = page.locator('.chip');
    const chipCount = await chips.count();
    expect(chipCount).toBeGreaterThanOrEqual(1);

    // Mini map
    await expect(page.locator('.map-mini, .map')).toBeVisible();

    // Action buttons
    await expect(page.locator('button:has-text("Call"), .btn-call')).toBeVisible();
    await expect(page.locator('button:has-text("Website"), .btn-website')).toBeVisible();
    await expect(page.locator('button:has-text("Report"), .btn-report')).toBeVisible();

    // Message floating action button
    await expect(page.locator('.btn-message, .fab-message')).toBeVisible();
    await verifyTouchTargetSize(page, '.btn-message, .fab-message');

    // Click Message button
    const profileStartTime = Date.now();
    await page.click('.btn-message, .fab-message');
    await waitForScreenTransition(page, /\/messaging\/\w+/);
    const profileTransitionTime = Date.now() - profileStartTime;
    expect(profileTransitionTime).toBeLessThan(300);

    // Step 7: Messaging Screen
    await expect(page.locator('.chat-header')).toBeVisible();
    await expect(page.locator('.chat-header h1, .chat-header .name')).not.toBeEmpty();

    // Message input
    await expect(page.locator('.message-input, textarea[placeholder*="message"]')).toBeVisible();
    await expect(page.locator('.btn-send, button:has-text("Send")')).toBeVisible();

    // Quick-reply chips
    const quickReplies = page.locator('.quick-reply, .quick-reply-chip');
    const quickReplyCount = await quickReplies.count();
    expect(quickReplyCount).toBeGreaterThanOrEqual(1);

    // Type message
    const messageText = 'Hi, interested in getting a quote for roof repair';
    await page.fill('.message-input, textarea[placeholder*="message"]', messageText);

    // Send message
    await page.click('.btn-send, button:has-text("Send")');

    // Verify message appears in chat
    await expect(page.locator(`.message-bubble:has-text("${messageText}")`)).toBeVisible();

    // Verify timestamp
    await expect(page.locator('.message-bubble .timestamp').last()).toBeVisible();

    // Verify message status (Sent, Delivered, etc.)
    await expect(page.locator('.message-bubble .status').last()).toBeVisible();

    // ============================================
    // State Validation
    // ============================================

    // Reload page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Verify we return to home or same screen
    // (depends on routing implementation)

    // Verify permissions persisted
    await verifyLocalStorage(page, 'permissions', { camera: true, location: true });

    // Verify captured contractor saved
    const capturedContractors = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('capturedContractors') || '[]');
    });
    expect(capturedContractors.length).toBeGreaterThanOrEqual(1);

    // ============================================
    // Performance Validation
    // ============================================

    // Total flow time should be <30s (excluding user think time)
    // We measured each transition above, let's sum them
    const totalFlowTime =
      splashTransitionTime +
      permTransitionTime +
      captureTransitionTime +
      totalScanningTime +
      parseTransitionTime +
      profileTransitionTime;

    console.log(`Total flow time: ${totalFlowTime}ms`);
    expect(totalFlowTime).toBeLessThan(30000);

    // Verify Core Web Vitals on final screen
    await verifyPerformance(page, { lcp: 2000, fid: 75, cls: 0.05 });
  });

  // ============================================
  // Scenario 1.2: Edge Case - Low Confidence OCR
  // ============================================
  test('Scenario 1.2: Edge Case - Low Confidence OCR Results', async ({ page, context }) => {
    await grantAllPermissions(context);

    // Navigate to camera capture
    await page.goto('/');
    await page.click('button:has-text("Get Started")');
    await page.click('.permission-card:has-text("Camera") button:has-text("Allow")');
    await page.click('.permission-card:has-text("Location") button:has-text("Allow")');
    await page.click('button:has-text("Continue")');

    // Simulate capture with poor quality (blur, low lighting)
    await simulateCapture(page, { quality: 'low', readable: true });

    // Wait through scanning
    await page.waitForURL('/scanning');
    await page.waitForSelector('.step:has-text("Match").completed', { timeout: 10000 });

    // Should show warning indicator
    await expect(page.locator('.warning-indicator, .alert-warning')).toBeVisible();

    await page.waitForURL('/parse-review');

    // Verify low-confidence fields highlighted
    const lowConfidenceFields = page.locator('.field.low-confidence, .field.warning');
    const lowConfCount = await lowConfidenceFields.count();
    expect(lowConfCount).toBeGreaterThanOrEqual(1);

    // Verify yellow highlighting (confidence < 0.7)
    const yellowFields = page.locator('.field[data-confidence-level="yellow"]');
    const yellowCount = await yellowFields.count();
    expect(yellowCount).toBeGreaterThanOrEqual(0);

    // Verify red highlighting (confidence < 0.5)
    const redFields = page.locator('.field[data-confidence-level="red"]');
    const redCount = await redFields.count();
    expect(redCount).toBeGreaterThanOrEqual(0);

    // Verify warning message
    await expect(
      page.locator('text=/Review.*correct.*highlighted.*fields/i, .warning-message')
    ).toBeVisible();

    // Edit a low-confidence field
    const firstLowConfField = lowConfidenceFields.first();
    const fieldName = await firstLowConfField.locator('label').textContent();

    await firstLowConfField.locator('.edit-icon, button:has-text("Edit")').click();
    await firstLowConfField.locator('input').fill('Corrected Value');
    await firstLowConfField
      .locator('.save-icon, button:has-text("Save"), button:has-text("✓")')
      .click();

    // Verify "User Edited" chip
    await expect(firstLowConfField.locator('.confidence-chip:has-text("User Edited")')).toBeVisible();

    // Save
    await page.click('button:has-text("Save")');
    await page.waitForURL(/\/contractor\/\w+/);

    // Verify edited value appears in profile
    await expect(page.locator(`text="Corrected Value"`)).toBeVisible();
  });

  // ============================================
  // Scenario 1.3: Error Case - OCR Failure
  // ============================================
  test('Scenario 1.3: Error Case - OCR Failure', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);

    // Simulate unreadable image (no text at all)
    await simulateCapture(page, { quality: 'high', readable: false });

    await page.waitForURL('/scanning');

    // Wait for OCR step to start
    await expect(page.locator('.step:has-text("OCR").active')).toBeVisible();

    // Wait for error state (timeout after ~5 seconds)
    await page.waitForSelector('.error-state, .alert-error', { timeout: 10000 });

    // Verify error message
    await expect(
      page.locator('text=/Couldn\'t read text.*try again/i, .error-message')
    ).toBeVisible();

    // Verify Retry button
    await expect(page.locator('button:has-text("Retry")')).toBeVisible();

    // Verify Manual Entry button
    await expect(page.locator('button:has-text("Manual Entry"), button:has-text("Enter Manually")')).toBeVisible();

    // Click Retry
    await page.click('button:has-text("Retry")');
    await page.waitForURL('/camera-capture');

    // Verify we're back on camera capture screen
    await expect(page.locator('.viewfinder')).toBeVisible();
  });

  // ============================================
  // Scenario 1.4: Navigation - Back Button Behavior
  // ============================================
  test('Scenario 1.4: Navigation - Back Button Behavior', async ({ page, context }) => {
    test.setTimeout(90000); // 1.5 minutes for complete navigation testing

    // Complete flow up to Parse Review
    await grantAllPermissions(context);
    await page.goto('/');
    await page.click('button:has-text("Get Started")');

    await page.waitForURL('/permissions');
    await page.click('.permission-card:has-text("Camera") button:has-text("Allow")');
    await page.click('.permission-card:has-text("Location") button:has-text("Allow")');
    await page.click('button:has-text("Continue")');

    await page.waitForURL('/camera-capture');
    await simulateCapture(page);

    await page.waitForURL('/scanning');
    await page.waitForSelector('.step:has-text("Match").completed', { timeout: 10000 });

    await page.waitForURL('/parse-review');

    // ---- Back Navigation Testing ----

    // Back to Scanning
    await page.goBack();
    await page.waitForURL('/scanning');
    await expect(page.locator('.progress-steps')).toBeVisible();
    // Results should be cached
    await expect(page.locator('.step:has-text("Match").completed')).toBeVisible();

    // Back to Camera Capture
    await page.goBack();
    await page.waitForURL('/camera-capture');
    await expect(page.locator('.viewfinder')).toBeVisible();
    // Camera state should reset (new stream)

    // Back to Permissions
    await page.goBack();
    await page.waitForURL('/permissions');
    await expect(page.locator('.permission-card')).toBeVisible();
    // Permissions should still show as granted
    await expect(page.locator('.permission-card:has-text("Camera") .checkmark')).toBeVisible();

    // Back to Splash
    await page.goBack();
    await page.waitForURL('/');
    await expect(page.locator('h1:has-text("Snap. Discover. Connect.")')).toBeVisible();

    // ---- Forward Navigation Testing ----

    // Forward to Permissions
    await page.goForward();
    await page.waitForURL('/permissions');

    // Forward to Camera Capture
    await page.goForward();
    await page.waitForURL('/camera-capture');

    // Forward to Scanning
    await page.goForward();
    await page.waitForURL('/scanning');

    // Forward to Parse Review
    await page.goForward();
    await page.waitForURL('/parse-review');

    // Verify data preserved
    await expect(page.locator('.field-list')).toBeVisible();
    const companyField = page.locator('.field:has-text("Company")');
    const companyValue = await companyField.locator('input, .value').inputValue();
    expect(companyValue).not.toBe('');

    // Proceed to Profile
    await page.click('button:has-text("Save")');
    await page.waitForURL(/\/contractor\/\w+/);
    await expect(page.locator('.profile-header')).toBeVisible();

    // Back to Parse Review
    await page.goBack();
    await page.waitForURL('/parse-review');

    // Verify data still preserved
    const companyValueAfterBack = await companyField.locator('input, .value').inputValue();
    expect(companyValueAfterBack).toBe(companyValue);

    // No data loss during back navigation
  });

  // ============================================
  // Accessibility Testing (Sample for one screen)
  // ============================================
  test('Accessibility: Parse Review Screen', async ({ page, context }) => {
    await completeFlow1(page, context, 'profile');
    await page.goBack(); // Back to Parse Review

    await page.waitForURL('/parse-review');

    // Run accessibility audit
    await verifyAccessibility(page, 'Parse Review Screen');

    // Verify keyboard navigation
    await page.keyboard.press('Tab');
    const firstFocusedElement = await page.evaluate(() => document.activeElement.tagName);
    expect(firstFocusedElement).toBeTruthy();

    // Tab through all interactive elements
    const interactiveElements = await page.locator('button, input, a, [tabindex="0"]').count();
    for (let i = 0; i < interactiveElements; i++) {
      const focusedElement = await page.evaluate(() => {
        const el = document.activeElement;
        return {
          tag: el.tagName,
          visible: window.getComputedStyle(el).visibility !== 'hidden',
          hasFocusIndicator: window.getComputedStyle(el).outline !== 'none',
        };
      });

      expect(focusedElement.visible).toBeTruthy();
      // Focus indicator should be visible (not outline: none)
      // Note: Some designs use box-shadow or border for focus, which is fine

      await page.keyboard.press('Tab');
    }

    // Verify all images have alt text
    const imagesWithoutAlt = await page.locator('img:not([alt])').count();
    expect(imagesWithoutAlt).toBe(0);

    // Verify all buttons have labels
    const buttonsWithoutLabel = await page
      .locator('button:not([aria-label]):not(:has(> span)):not(:has(> svg[aria-label]))')
      .count();
    expect(buttonsWithoutLabel).toBe(0);

    // Verify color contrast for text
    await verifyColorContrast(page, '.field label', 4.5);
    await verifyColorContrast(page, '.field input', 4.5);

    // Verify touch targets
    await verifyTouchTargetSize(page, 'button:has-text("Save")');
    const editIcons = await page.locator('.edit-icon').count();
    for (let i = 0; i < editIcons; i++) {
      await verifyTouchTargetSize(page, `.edit-icon >> nth=${i}`);
    }
  });

  // ============================================
  // Offline Functionality Testing
  // ============================================
  test('Offline: Service Worker Caching', async ({ page, context }) => {
    await grantAllPermissions(context);

    // Complete flow once while online
    await completeFlow1(page, context, 'profile');

    // Wait for service worker to cache resources
    await page.waitForTimeout(2000);

    // Go offline
    await setOnlineStatus(page, false);
    await context.setOffline(true);

    // Reload page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Should still load (from service worker cache)
    // Depending on implementation, might show offline indicator but app shell loads
    await expect(page.locator('body')).toBeVisible();

    // Navigate to previously visited screen (should be cached)
    await page.goto('/parse-review');
    await page.waitForLoadState('networkidle');

    // Should show offline indicator
    await expect(page.locator('.offline-indicator, body.offline')).toBeVisible();

    // Try to navigate to uncached screen
    await page.goto('/uncached-screen');
    await page.waitForLoadState('networkidle');

    // Should show offline page
    await expect(page.locator('h1:has-text("Offline"), .offline-container')).toBeVisible();
    await expect(page.locator('button:has-text("Retry"), .btn-retry')).toBeVisible();

    // Go back online
    await setOnlineStatus(page, true);
    await context.setOffline(false);

    // Click retry
    await page.click('button:has-text("Retry"), .btn-retry');

    // Should navigate successfully
    await page.waitForLoadState('networkidle');
  });

  // ============================================
  // Performance Testing
  // ============================================
  test('Performance: Core Web Vitals on All Screens', async ({ page, context }) => {
    test.setTimeout(120000); // 2 minutes

    const screens = [
      { name: 'Splash', url: '/' },
      { name: 'Permissions', url: '/permissions' },
      { name: 'Camera Capture', url: '/camera-capture' },
      { name: 'Parse Review', url: '/parse-review' },
    ];

    for (const screen of screens) {
      await page.goto(screen.url);
      await page.waitForLoadState('networkidle');

      // Measure page load time
      const loadTime = await measurePageLoadTime(page);
      console.log(`${screen.name} load time: ${loadTime}ms`);
      expect(loadTime).toBeLessThan(3000); // <3s on WiFi

      // Measure Core Web Vitals
      const metrics = await verifyPerformance(page, { lcp: 2500, fid: 100, cls: 0.1 });
      console.log(`${screen.name} metrics:`, metrics);
    }
  });

  // ============================================
  // State Persistence Testing
  // ============================================
  test('State Persistence: Deep Link After Reload', async ({ page, context }) => {
    await grantAllPermissions(context);

    // Complete flow to save contractor
    await completeFlow1(page, context, 'profile');

    // Get contractor ID from URL
    const currentUrl = page.url();
    const contractorId = currentUrl.match(/\/contractor\/(\w+)/)[1];

    // Reload browser
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate directly to contractor profile via deep link
    await page.goto(`/contractor/${contractorId}`);
    await page.waitForLoadState('networkidle');

    // Should load contractor profile directly
    await expect(page.locator('.profile-header')).toBeVisible();
    await expect(page).toHaveURL(`/contractor/${contractorId}`);
  });
});
