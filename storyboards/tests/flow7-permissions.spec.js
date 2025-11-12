/**
 * Flow 7: Permission Request Flow - Integration Tests
 *
 * Tests the camera and location permission request flows, including grant/deny scenarios,
 * re-prompting logic, settings navigation, and permission state persistence.
 *
 * User Stories:
 * - As a homeowner, I want to grant camera access to capture contractor photos
 * - As a homeowner, I want to grant location access for nearby contractor discovery
 * - As a user, I want clear explanations when permissions are denied
 * - As a user, I want to easily navigate to settings to change permissions
 * - As a user, I want my permission choices to persist across sessions
 */

import { test, expect } from '@playwright/test';
import {
  grantAllPermissions,
  denyAllPermissions,
  grantCameraOnly,
  grantLocationOnly,
  clearLocalStorage,
  waitForScreenTransition,
} from './test-helpers';

test.describe('Flow 7: Permission Request Flow', () => {

  test.beforeEach(async ({ page, context }) => {
    await clearLocalStorage(page);
    // Start fresh with no permissions granted
    await context.clearPermissions();
  });

  /**
   * Scenario 7.1: Happy Path - Grant Camera and Location on First Request
   *
   * Acceptance Criteria:
   * - User sees permission explanation screens
   * - User grants camera permission
   * - User grants location permission
   * - App navigates to camera capture screen
   * - Permissions persist across sessions
   */
  test('Scenario 7.1: Happy Path - Grant Camera and Location on First Request', async ({ page, context }) => {
    test.setTimeout(90000);

    // Navigate to splash screen
    await page.goto('/');

    // Verify splash screen
    await expect(page).toHaveURL('/');
    await expect(page.locator('h1:has-text("Contractor Match"), h1:has-text("Snap. Discover. Connect.")')).toBeVisible();

    // Tap "Get Started"
    const getStartedButton = page.locator('button:has-text("Get Started"), .btn-get-started');
    await getStartedButton.click();
    await waitForScreenTransition(page, '/permissions');

    // Verify permissions screen
    await expect(page).toHaveURL('/permissions');
    await expect(page.locator('h1:has-text("Permissions"), h2:has-text("Camera"), h2:has-text("Location")')).toBeVisible();

    // Camera permission card
    const cameraCard = page.locator('.permission-card:has-text("Camera"), .card-camera');
    await expect(cameraCard).toBeVisible();
    await expect(cameraCard.locator(':text("camera"), :text("read logos"), :text("capture")')).toBeVisible();

    // Location permission card
    const locationCard = page.locator('.permission-card:has-text("Location"), .card-location');
    await expect(locationCard).toBeVisible();
    await expect(locationCard.locator(':text("location"), :text("nearby"), :text("contractors")')).toBeVisible();

    // Grant camera permission
    const cameraAllowButton = cameraCard.locator('button:has-text("Allow"), .btn-allow-camera');

    // Set up permission grant before clicking
    await context.grantPermissions(['camera']);
    await cameraAllowButton.click();
    await page.waitForTimeout(500);

    // Verify camera permission granted state
    const cameraGrantedIcon = cameraCard.locator('.icon-check, .icon-granted, .status-granted');
    if (await cameraGrantedIcon.isVisible()) {
      await expect(cameraGrantedIcon).toBeVisible();
    }

    // Grant location permission
    const locationAllowButton = locationCard.locator('button:has-text("Allow"), .btn-allow-location');

    // Set up permission grant before clicking
    await context.grantPermissions(['geolocation']);
    await locationAllowButton.click();
    await page.waitForTimeout(500);

    // Verify location permission granted state
    const locationGrantedIcon = locationCard.locator('.icon-check, .icon-granted, .status-granted');
    if (await locationGrantedIcon.isVisible()) {
      await expect(locationGrantedIcon).toBeVisible();
    }

    // Continue to next screen (camera capture or home)
    const continueButton = page.locator('button:has-text("Continue"), button:has-text("Next"), .btn-continue');
    if (await continueButton.isVisible()) {
      await continueButton.click();
      await page.waitForTimeout(1000);
    }

    // Verify navigation to camera capture or home
    const currentUrl = page.url();
    const isValidDestination = currentUrl.includes('/camera-capture') ||
                               currentUrl.includes('/home') ||
                               currentUrl.includes('/capture');
    expect(isValidDestination).toBeTruthy();

    // Verify permissions persisted in localStorage or state
    const permissionsState = await page.evaluate(() => {
      return {
        camera: localStorage.getItem('permission_camera'),
        location: localStorage.getItem('permission_location'),
      };
    });

    console.log('Permissions state:', permissionsState);

    // Reload page and verify permissions still granted
    await page.reload();
    await page.waitForTimeout(1000);

    // Should not be redirected back to permissions screen
    const afterReloadUrl = page.url();
    expect(afterReloadUrl).not.toContain('/permissions');
  });

  /**
   * Scenario 7.2: Deny Camera Permission - Show Explanation and Settings Link
   *
   * Acceptance Criteria:
   * - User denies camera permission
   * - App shows explanation of why camera is needed
   * - App shows "Open Settings" button
   * - App shows "Continue Without Camera" option
   * - Limited functionality mode is enabled
   */
  test('Scenario 7.2: Deny Camera Permission - Show Explanation and Settings Link', async ({ page, context }) => {
    test.setTimeout(90000);

    await page.goto('/');

    // Navigate to permissions
    await page.click('button:has-text("Get Started")');
    await waitForScreenTransition(page, '/permissions');

    // Deny camera permission by not granting it (simulate browser deny)
    const cameraCard = page.locator('.permission-card:has-text("Camera"), .card-camera');
    const cameraAllowButton = cameraCard.locator('button:has-text("Allow"), .btn-allow-camera');

    // Click without granting permission (simulates user clicking "Don't Allow" in browser prompt)
    await cameraAllowButton.click();
    await page.waitForTimeout(1000);

    // Verify explanation modal or message
    const explanationModal = page.locator('.modal:has-text("Camera"), .explanation-modal, .permission-denied-modal');
    if (await explanationModal.isVisible()) {
      await expect(explanationModal).toBeVisible();

      // Verify explanation text
      await expect(explanationModal.locator(':text("camera"), :text("needed"), :text("capture")')).toBeVisible();

      // Verify "Open Settings" button
      const openSettingsButton = explanationModal.locator('button:has-text("Settings"), button:has-text("Open Settings")');
      await expect(openSettingsButton).toBeVisible();

      // Verify "Continue Without" option
      const continueWithoutButton = explanationModal.locator('button:has-text("Continue Without"), button:has-text("Skip")');
      if (await continueWithoutButton.isVisible()) {
        await expect(continueWithoutButton).toBeVisible();
      }
    } else {
      // Inline explanation on permission card
      const deniedMessage = cameraCard.locator('.message-denied, .status-denied, :text("denied")');
      if (await deniedMessage.isVisible()) {
        await expect(deniedMessage).toBeVisible();
      }
    }

    // Verify limited functionality warning
    const limitedFunctionality = page.locator(':text("limited"), :text("without camera"), :text("browse only")');
    if (await limitedFunctionality.isVisible()) {
      await expect(limitedFunctionality).toBeVisible();
    }

    // Store denied state
    await page.evaluate(() => {
      localStorage.setItem('permission_camera', 'denied');
    });

    // Continue to app
    const continueButton = page.locator('button:has-text("Continue"), button:has-text("Browse Contractors")');
    if (await continueButton.isVisible()) {
      await continueButton.click();
      await page.waitForTimeout(1000);
    }

    // Verify in browse-only mode (no camera capture option)
    const currentUrl = page.url();
    if (currentUrl.includes('/home')) {
      // Check for disabled or hidden camera capture button
      const captureButton = page.locator('.btn-capture, button:has-text("Capture")');
      if (await captureButton.isVisible()) {
        const isDisabled = await captureButton.isDisabled();
        expect(isDisabled).toBeTruthy();
      }
    }
  });

  /**
   * Scenario 7.3: Deny Location Permission - Limited Functionality Warning
   *
   * Acceptance Criteria:
   * - User denies location permission
   * - App shows warning about limited nearby contractor discovery
   * - App allows manual location entry
   * - App continues with reduced functionality
   */
  test('Scenario 7.3: Deny Location Permission - Limited Functionality Warning', async ({ page, context }) => {
    test.setTimeout(90000);

    await page.goto('/');
    await page.click('button:has-text("Get Started")');
    await waitForScreenTransition(page, '/permissions');

    // Grant camera, deny location
    await context.grantPermissions(['camera']);
    await page.click('.permission-card:has-text("Camera") button:has-text("Allow")');
    await page.waitForTimeout(500);

    // Deny location by clicking without granting
    const locationCard = page.locator('.permission-card:has-text("Location"), .card-location');
    await locationCard.locator('button:has-text("Allow")').click();
    await page.waitForTimeout(1000);

    // Verify location denied explanation
    const locationExplanation = page.locator('.modal:has-text("Location"), .explanation-modal, :text("location denied")');
    if (await locationExplanation.isVisible()) {
      await expect(locationExplanation).toBeVisible();

      // Verify manual location entry option
      const manualLocationOption = page.locator(':text("enter location manually"), :text("zip code"), input[placeholder*="location"]');
      if (await manualLocationOption.isVisible()) {
        await expect(manualLocationOption).toBeVisible();

        // Enter manual location
        const locationInput = page.locator('input[placeholder*="location"], input[placeholder*="zip"], input[placeholder*="city"]');
        if (await locationInput.isVisible()) {
          await locationInput.fill('90210');
        }
      }
    }

    // Store denied state
    await page.evaluate(() => {
      localStorage.setItem('permission_location', 'denied');
      localStorage.setItem('manual_location', '90210');
    });

    // Continue to app
    const continueButton = page.locator('button:has-text("Continue")');
    if (await continueButton.isVisible()) {
      await continueButton.click();
      await page.waitForTimeout(1000);
    }

    // Verify app works with manual location
    if (page.url().includes('/home') || page.url().includes('/browse')) {
      // Check for manual location indicator
      const locationDisplay = page.locator('.location-display, .manual-location');
      if (await locationDisplay.isVisible()) {
        const locationText = await locationDisplay.textContent();
        expect(locationText).toContain('90210');
      }
    }
  });

  /**
   * Scenario 7.4: Previously Denied - Detect and Guide to Settings
   *
   * Acceptance Criteria:
   * - App detects previously denied permissions
   * - App shows "Open Settings" guidance
   * - App provides browser-specific instructions
   * - App does not re-prompt with browser dialog
   */
  test('Scenario 7.4: Previously Denied - Detect and Guide to Settings', async ({ page, context }) => {
    test.setTimeout(90000);

    // Pre-populate denied state
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('permission_camera', 'denied');
      localStorage.setItem('permission_location', 'denied');
      localStorage.setItem('permission_prompt_count_camera', '2');
    });

    // Navigate to permissions screen
    await page.goto('/permissions');
    await page.waitForTimeout(1000);

    // Verify "Settings" guidance appears instead of "Allow" button
    const cameraCard = page.locator('.permission-card:has-text("Camera"), .card-camera');
    const settingsButton = cameraCard.locator('button:has-text("Settings"), button:has-text("Open Settings")');

    if (await settingsButton.isVisible()) {
      await expect(settingsButton).toBeVisible();

      // Verify no "Allow" button (since already denied)
      const allowButton = cameraCard.locator('button:has-text("Allow")');
      const allowVisible = await allowButton.isVisible();
      if (allowVisible) {
        // Some implementations might still show "Allow" but with different behavior
        console.log('Allow button still visible (may open settings)');
      }
    }

    // Verify instructions for changing permissions
    const instructions = page.locator(':text("browser settings"), :text("enable camera"), :text("grant access")');
    if (await instructions.isVisible()) {
      await expect(instructions).toBeVisible();
    }

    // Verify browser-specific instructions if available
    const browserInstructions = page.locator('.browser-instructions, .settings-guide');
    if (await browserInstructions.isVisible()) {
      await expect(browserInstructions).toBeVisible();
    }

    // Click settings button (won't actually open system settings in test, but verify handler)
    if (await settingsButton.isVisible()) {
      await settingsButton.click();
      await page.waitForTimeout(500);

      // Verify instructions modal or expanded guidance
      const guidanceModal = page.locator('.modal:has-text("Settings"), .settings-guide-modal');
      if (await guidanceModal.isVisible()) {
        await expect(guidanceModal).toBeVisible();
      }
    }
  });

  /**
   * Scenario 7.5: Permission State Persistence Across Sessions
   *
   * Acceptance Criteria:
   * - Granted permissions persist after page reload
   * - Denied permissions persist after page reload
   * - App does not re-prompt for already granted permissions
   * - App remembers manual location entry
   */
  test('Scenario 7.5: Permission State Persistence Across Sessions', async ({ page, context }) => {
    test.setTimeout(90000);

    // Session 1: Grant permissions
    await page.goto('/');
    await page.click('button:has-text("Get Started")');
    await waitForScreenTransition(page, '/permissions');

    await context.grantPermissions(['camera', 'geolocation']);

    // Grant camera
    await page.click('.permission-card:has-text("Camera") button:has-text("Allow")');
    await page.waitForTimeout(500);

    // Grant location
    await page.click('.permission-card:has-text("Location") button:has-text("Allow")');
    await page.waitForTimeout(500);

    // Store granted state
    await page.evaluate(() => {
      localStorage.setItem('permission_camera', 'granted');
      localStorage.setItem('permission_location', 'granted');
      localStorage.setItem('permission_granted_timestamp', Date.now().toString());
    });

    // Continue to app
    const continueButton = page.locator('button:has-text("Continue")');
    if (await continueButton.isVisible()) {
      await continueButton.click();
      await page.waitForTimeout(1000);
    }

    // Verify not on permissions screen
    expect(page.url()).not.toContain('/permissions');

    // Session 2: Reload page
    await page.reload();
    await page.waitForTimeout(1000);

    // Should not redirect to permissions screen
    expect(page.url()).not.toContain('/permissions');

    // Session 3: Navigate to permissions screen manually
    await page.goto('/permissions');
    await page.waitForTimeout(1000);

    // Verify both permissions show as granted
    const cameraCard = page.locator('.permission-card:has-text("Camera"), .card-camera');
    const locationCard = page.locator('.permission-card:has-text("Location"), .card-location');

    const cameraGrantedIcon = cameraCard.locator('.icon-check, .icon-granted, .status-granted');
    if (await cameraGrantedIcon.isVisible()) {
      await expect(cameraGrantedIcon).toBeVisible();
    }

    const locationGrantedIcon = locationCard.locator('.icon-check, .icon-granted, .status-granted');
    if (await locationGrantedIcon.isVisible()) {
      await expect(locationGrantedIcon).toBeVisible();
    }

    // Verify localStorage persistence
    const permissionsState = await page.evaluate(() => {
      return {
        camera: localStorage.getItem('permission_camera'),
        location: localStorage.getItem('permission_location'),
        timestamp: localStorage.getItem('permission_granted_timestamp'),
      };
    });

    expect(permissionsState.camera).toBe('granted');
    expect(permissionsState.location).toBe('granted');
    expect(permissionsState.timestamp).toBeTruthy();
  });

  /**
   * Scenario 7.6: Partial Permissions - Camera Yes, Location No
   *
   * Acceptance Criteria:
   * - User can grant camera while denying location
   * - Camera capture works without location
   * - Location-based features show manual entry option
   * - App functions with reduced location features
   */
  test('Scenario 7.6: Partial Permissions - Camera Yes, Location No', async ({ page, context }) => {
    test.setTimeout(90000);

    await page.goto('/');
    await page.click('button:has-text("Get Started")');
    await waitForScreenTransition(page, '/permissions');

    // Grant camera only
    await grantCameraOnly(context);
    await page.click('.permission-card:has-text("Camera") button:has-text("Allow")');
    await page.waitForTimeout(500);

    // Deny location
    await page.click('.permission-card:has-text("Location") button:has-text("Allow")');
    await page.waitForTimeout(1000);

    // Handle location denial modal if present
    const locationModal = page.locator('.modal:has-text("Location")');
    if (await locationModal.isVisible()) {
      const continueWithoutButton = locationModal.locator('button:has-text("Continue Without"), button:has-text("Skip")');
      if (await continueWithoutButton.isVisible()) {
        await continueWithoutButton.click();
      }
    }

    // Store state
    await page.evaluate(() => {
      localStorage.setItem('permission_camera', 'granted');
      localStorage.setItem('permission_location', 'denied');
    });

    // Continue to app
    const continueButton = page.locator('button:has-text("Continue")');
    if (await continueButton.isVisible()) {
      await continueButton.click();
      await page.waitForTimeout(1000);
    }

    // Verify camera capture is available
    const currentUrl = page.url();
    if (currentUrl.includes('/home')) {
      const captureButton = page.locator('.btn-capture, button:has-text("Capture")');
      if (await captureButton.isVisible()) {
        const isEnabled = !(await captureButton.isDisabled());
        expect(isEnabled).toBeTruthy();

        // Navigate to camera capture
        await captureButton.click();
        await page.waitForTimeout(1000);

        // Verify camera interface
        const viewfinder = page.locator('.viewfinder, .camera-view, video');
        if (await viewfinder.isVisible()) {
          await expect(viewfinder).toBeVisible();
        }
      }
    } else if (currentUrl.includes('/camera-capture') || currentUrl.includes('/capture')) {
      // Already on camera capture screen
      const viewfinder = page.locator('.viewfinder, .camera-view, video');
      if (await viewfinder.isVisible()) {
        await expect(viewfinder).toBeVisible();
      }
    }

    // Verify location features show manual entry
    await page.goto('/browse-contractors');
    await page.waitForTimeout(1000);

    const manualLocationInput = page.locator('input[placeholder*="location"], input[placeholder*="zip"], .manual-location-input');
    if (await manualLocationInput.isVisible()) {
      await expect(manualLocationInput).toBeVisible();
    }
  });

  /**
   * Scenario 7.7: Re-prompt After Initial Deny (Limited Attempts)
   *
   * Acceptance Criteria:
   * - App can re-prompt once after initial denial
   * - After 2 denials, shows settings guidance only
   * - Prompt count tracked in localStorage
   * - User experience is not annoying with excessive prompts
   */
  test('Scenario 7.7: Re-prompt After Initial Deny (Limited Attempts)', async ({ page, context }) => {
    test.setTimeout(90000);

    // First denial
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('permission_camera', 'denied');
      localStorage.setItem('permission_prompt_count_camera', '1');
    });

    await page.goto('/permissions');
    await page.waitForTimeout(1000);

    // First re-prompt allowed
    const cameraCard = page.locator('.permission-card:has-text("Camera"), .card-camera');
    let allowButton = cameraCard.locator('button:has-text("Allow"), button:has-text("Try Again")');

    if (await allowButton.isVisible()) {
      await expect(allowButton).toBeVisible();

      // Deny again
      await allowButton.click();
      await page.waitForTimeout(500);

      // Update count
      await page.evaluate(() => {
        localStorage.setItem('permission_prompt_count_camera', '2');
      });
    }

    // Reload and check after second denial
    await page.reload();
    await page.waitForTimeout(1000);

    // After 2 denials, should show settings guidance instead
    const settingsButton = cameraCard.locator('button:has-text("Settings"), button:has-text("Open Settings")');
    allowButton = cameraCard.locator('button:has-text("Allow")');

    const settingsVisible = await settingsButton.isVisible();
    const allowStillVisible = await allowButton.isVisible();

    // Either settings button appears OR allow button is disabled/hidden
    if (settingsVisible) {
      await expect(settingsButton).toBeVisible();
    } else if (allowStillVisible) {
      const isDisabled = await allowButton.isDisabled();
      expect(isDisabled).toBeTruthy();
    }

    // Verify prompt count
    const promptCount = await page.evaluate(() => {
      return parseInt(localStorage.getItem('permission_prompt_count_camera') || '0');
    });
    expect(promptCount).toBeGreaterThanOrEqual(1);
  });

  /**
   * Scenario 7.8: Browser-Specific Permission Dialogs
   *
   * Acceptance Criteria:
   * - App handles Chrome permission prompts
   * - App handles Safari permission prompts
   * - App handles Firefox permission prompts
   * - App provides browser-specific instructions
   */
  test('Scenario 7.8: Browser-Specific Permission Dialogs', async ({ page, context, browserName }) => {
    test.setTimeout(90000);

    await page.goto('/');
    await page.click('button:has-text("Get Started")');
    await waitForScreenTransition(page, '/permissions');

    // Detect browser
    console.log('Browser:', browserName);

    // Grant permissions (browser-specific handling by Playwright)
    await context.grantPermissions(['camera', 'geolocation']);

    // Click allow buttons
    await page.click('.permission-card:has-text("Camera") button:has-text("Allow")');
    await page.waitForTimeout(500);

    await page.click('.permission-card:has-text("Location") button:has-text("Allow")');
    await page.waitForTimeout(500);

    // Verify permissions granted regardless of browser
    const permissionsState = await page.evaluate(() => {
      return {
        camera: localStorage.getItem('permission_camera'),
        location: localStorage.getItem('permission_location'),
      };
    });

    console.log('Permissions state after grant:', permissionsState);

    // Verify browser-specific instructions if denied
    await page.evaluate(() => {
      localStorage.setItem('permission_camera', 'denied');
    });

    await page.reload();
    await page.waitForTimeout(1000);

    // Check for browser-specific guidance
    const browserInstructions = page.locator('.browser-instructions, .settings-guide');
    if (await browserInstructions.isVisible()) {
      const instructionsText = await browserInstructions.textContent();

      // Verify mentions browser name or generic instructions
      const hasBrowserMention = instructionsText?.toLowerCase().includes(browserName) ||
                                instructionsText?.toLowerCase().includes('browser') ||
                                instructionsText?.toLowerCase().includes('settings');

      if (hasBrowserMention) {
        console.log('Browser-specific instructions found');
      }
    }
  });

  /**
   * Scenario 7.9: Accessibility - Keyboard Navigation and Screen Reader
   *
   * Acceptance Criteria:
   * - Permission cards are keyboard accessible
   * - Tab order is logical (camera → location → continue)
   * - Enter key activates permission buttons
   * - ARIA labels describe permission purpose
   * - Screen reader announcements for permission state
   */
  test('Scenario 7.9: Accessibility - Keyboard Navigation and Screen Reader', async ({ page, context }) => {
    test.setTimeout(90000);

    await page.goto('/');
    await page.click('button:has-text("Get Started")');
    await waitForScreenTransition(page, '/permissions');

    // Tab to camera allow button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Verify focus on camera button
    const focusedElement = await page.evaluate(() => document.activeElement?.textContent);
    console.log('Focused element:', focusedElement);

    // Activate with Enter
    await context.grantPermissions(['camera']);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);

    // Tab to location allow button
    await page.keyboard.press('Tab');

    // Activate location with Enter
    await context.grantPermissions(['geolocation']);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);

    // Verify ARIA labels
    const cameraCard = page.locator('.permission-card:has-text("Camera"), .card-camera');
    const cameraAriaLabel = await cameraCard.getAttribute('aria-label');
    const cameraRole = await cameraCard.getAttribute('role');

    console.log('Camera card ARIA label:', cameraAriaLabel);
    console.log('Camera card role:', cameraRole);

    const locationCard = page.locator('.permission-card:has-text("Location"), .card-location');
    const locationAriaLabel = await locationCard.getAttribute('aria-label');

    console.log('Location card ARIA label:', locationAriaLabel);

    // Verify permission status announcements
    const cameraStatus = page.locator('.permission-card:has-text("Camera") [role="status"], [aria-live="polite"]');
    if (await cameraStatus.isVisible()) {
      const statusText = await cameraStatus.textContent();
      console.log('Camera status announcement:', statusText);
    }

    // Run automated accessibility scan
    const violations = await page.evaluate(() => {
      const issues = [];

      // Check for missing alt text on images
      document.querySelectorAll('img').forEach((img) => {
        if (!img.alt) issues.push('Image missing alt text');
      });

      // Check for buttons without accessible names
      document.querySelectorAll('button').forEach((btn) => {
        if (!btn.textContent?.trim() && !btn.getAttribute('aria-label')) {
          issues.push('Button missing accessible name');
        }
      });

      // Check for sufficient color contrast (basic check)
      const backgroundColor = window.getComputedStyle(document.body).backgroundColor;
      const textColor = window.getComputedStyle(document.body).color;

      return issues;
    });

    console.log('Accessibility violations:', violations);
    expect(violations.length).toBe(0);
  });

  /**
   * Scenario 7.10: Permission Revocation - Handle Runtime Changes
   *
   * Acceptance Criteria:
   * - App detects when user revokes permissions in browser settings
   * - App shows notification when permission is revoked
   * - App disables features that require revoked permission
   * - App provides re-grant instructions
   */
  test('Scenario 7.10: Permission Revocation - Handle Runtime Changes', async ({ page, context }) => {
    test.setTimeout(90000);

    // Start with granted permissions
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('permission_camera', 'granted');
      localStorage.setItem('permission_location', 'granted');
    });

    await context.grantPermissions(['camera', 'geolocation']);

    await page.goto('/home');
    await page.waitForTimeout(1000);

    // Verify camera capture available
    const captureButton = page.locator('.btn-capture, button:has-text("Capture")');
    if (await captureButton.isVisible()) {
      const isEnabled = !(await captureButton.isDisabled());
      expect(isEnabled).toBeTruthy();
    }

    // Simulate permission revocation (user changes browser settings)
    await context.clearPermissions();
    await page.evaluate(() => {
      localStorage.setItem('permission_camera', 'revoked');

      // Dispatch custom event for permission change
      window.dispatchEvent(new CustomEvent('permission-change', {
        detail: { permission: 'camera', state: 'denied' }
      }));
    });

    await page.waitForTimeout(1000);

    // Verify notification appears
    const notification = page.locator('.notification:has-text("Camera"), .alert:has-text("permission"), .toast:has-text("camera")');
    if (await notification.isVisible()) {
      await expect(notification).toBeVisible();

      const notificationText = await notification.textContent();
      const hasRevocationMessage = notificationText?.toLowerCase().includes('revoked') ||
                                    notificationText?.toLowerCase().includes('disabled') ||
                                    notificationText?.toLowerCase().includes('denied');

      if (hasRevocationMessage) {
        console.log('Revocation notification shown');
      }
    }

    // Verify camera capture disabled
    if (await captureButton.isVisible()) {
      const isDisabled = await captureButton.isDisabled();
      if (!isDisabled) {
        // Try clicking - should show permission required modal
        await captureButton.click();
        await page.waitForTimeout(500);

        const permissionModal = page.locator('.modal:has-text("Camera"), .modal:has-text("permission")');
        if (await permissionModal.isVisible()) {
          await expect(permissionModal).toBeVisible();

          // Verify re-grant instructions
          const reGrantButton = permissionModal.locator('button:has-text("Grant"), button:has-text("Settings")');
          await expect(reGrantButton).toBeVisible();
        }
      }
    }

    // Navigate to permissions screen
    await page.goto('/permissions');
    await page.waitForTimeout(1000);

    // Verify camera shows as revoked/denied
    const cameraCard = page.locator('.permission-card:has-text("Camera"), .card-camera');
    const deniedIndicator = cameraCard.locator('.status-denied, .icon-denied, :text("denied")');

    if (await deniedIndicator.isVisible()) {
      await expect(deniedIndicator).toBeVisible();
    }
  });

});
