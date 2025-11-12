/**
 * Flow 2: Job Posting Flow (Homeowner)
 *
 * User Story: As a homeowner, I want to post a job description and receive contractor matches
 *
 * Flow Path:
 * Home Feed → Post Job Wizard (5 steps) → Match Results → Contractor Profile → Messaging
 *
 * Test Coverage:
 * - Happy path: Complete job posting with all fields
 * - Validation: Required field enforcement
 * - Edge cases: No matches, budget extremes, photo limits
 * - Navigation: Step progression, back button, skip options
 * - Accessibility: WCAG 2.1 AA compliance
 * - Performance: Wizard step transitions, match algorithm speed
 * - State: Job persistence, draft saving, match refresh
 */

const { test, expect } = require('@playwright/test');
const {
  grantAllPermissions,
  completeSplashAndPermissions,
  completeJobPosting,
  navigateToScreen,
  waitForScreenTransition,
  verifyAccessibility,
  verifyPerformance,
  mockApiResponse,
  setNetworkConditions,
  takeScreenshot,
  verifyTouchTargetSize,
  verifyColorContrast,
  verifyLocalStorage,
  clearLocalStorage,
  measurePageLoadTime,
  waitForImages,
} = require('./test-helpers');

test.describe('Flow 2: Job Posting Flow', () => {
  test.beforeEach(async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);
  });

  /**
   * Scenario 2.1: Happy Path - Complete Job Post and Match
   *
   * Steps:
   * 1. Navigate to Home Feed
   * 2. Tap "Post a Job"
   * 3. Complete all 5 wizard steps
   * 4. Submit job and receive matches
   * 5. View contractor profile from results
   * 6. Send message to contractor
   *
   * Expected:
   * - All wizard steps complete successfully
   * - Matches display with confidence scores
   * - Job saved to "My Jobs" list
   * - Message thread created
   */
  test('Scenario 2.1: Happy Path - Complete Job Post and Match', async ({ page, context }) => {
    test.setTimeout(90000); // 1.5 minutes

    // Step 1: Navigate to Home Feed (skip onboarding for this flow)
    await page.goto('/');
    await completeSplashAndPermissions(page, context);
    await expect(page).toHaveURL('/home');

    // Verify Home Feed structure
    await expect(page.locator('h1, .home-header')).toBeVisible();
    await expect(page.locator('text=/Post a Job/i, .cta-post-job')).toBeVisible();

    // Verify touch target size
    await verifyTouchTargetSize(page, 'button:has-text("Post a Job"), .cta-post-job');

    // Step 2: Tap "Post a Job"
    const startTime = Date.now();
    await page.click('button:has-text("Post a Job"), .cta-post-job');
    await waitForScreenTransition(page, '/post-job');
    const navTime = Date.now() - startTime;
    expect(navTime).toBeLessThan(300); // Target: <300ms

    // Verify wizard initialized
    await expect(page.locator('.wizard-container, .post-job-wizard')).toBeVisible();
    await expect(page.locator('.stepper, .progress-indicator')).toBeVisible();

    // Verify 5 steps displayed
    const steps = page.locator('.step, .stepper-item');
    await expect(steps).toHaveCount(5);

    // Verify step names
    await expect(page.locator('.step:has-text("Category")')).toBeVisible();
    await expect(page.locator('.step:has-text("Describe")')).toBeVisible();
    await expect(page.locator('.step:has-text("Photos")')).toBeVisible();
    await expect(page.locator('.step:has-text("Budget")')).toBeVisible();
    await expect(page.locator('.step:has-text("Timing")')).toBeVisible();

    // Step 3.1: Select Category
    await expect(page.locator('.wizard-step-1, .category-selection')).toBeVisible();

    // Verify category tiles
    const categoryTiles = page.locator('.category-tile, .category-card');
    const tileCount = await categoryTiles.count();
    expect(tileCount).toBeGreaterThanOrEqual(6); // At least 6 categories

    // Verify common categories present
    await expect(page.locator('.category-tile:has-text("Roofing")')).toBeVisible();
    await expect(page.locator('.category-tile:has-text("HVAC")')).toBeVisible();
    await expect(page.locator('.category-tile:has-text("Plumbing")')).toBeVisible();

    // Select Roofing
    await page.click('.category-tile:has-text("Roofing")');
    await expect(page.locator('.category-tile:has-text("Roofing").selected, .category-tile:has-text("Roofing").active')).toBeVisible();

    // Next button should be enabled
    await expect(page.locator('button:has-text("Next")')).toBeEnabled();

    const step1Time = Date.now();
    await page.click('button:has-text("Next")');
    await page.waitForSelector('.wizard-step-2, .describe-step', { timeout: 5000 });
    const step1Duration = Date.now() - step1Time;
    expect(step1Duration).toBeLessThan(300);

    // Step 3.2: Describe Job
    await expect(page.locator('.wizard-step-2, .describe-step')).toBeVisible();
    await expect(page.locator('.stepper .step:nth-child(2).active')).toBeVisible();

    // Verify form fields
    await expect(page.locator('textarea[placeholder*="Describe"], textarea[name="description"]')).toBeVisible();
    await expect(page.locator('label:has-text("Description")')).toBeVisible();

    // Fill description
    const jobDescription = 'Need roof repair for leak above master bedroom. Noticed water stains on ceiling after recent storm. Urgently need assessment and repair.';
    await page.fill('textarea[placeholder*="Describe"], textarea[name="description"]', jobDescription);

    // Verify character count if present
    const charCount = page.locator('.char-count, .character-counter');
    if (await charCount.isVisible()) {
      const countText = await charCount.textContent();
      expect(countText).toContain(jobDescription.length.toString());
    }

    // Next button enabled after min chars
    await expect(page.locator('button:has-text("Next")')).toBeEnabled();

    const step2Time = Date.now();
    await page.click('button:has-text("Next")');
    await page.waitForSelector('.wizard-step-3, .photos-step', { timeout: 5000 });
    const step2Duration = Date.now() - step2Time;
    expect(step2Duration).toBeLessThan(300);

    // Step 3.3: Upload Photos
    await expect(page.locator('.wizard-step-3, .photos-step')).toBeVisible();
    await expect(page.locator('.stepper .step:nth-child(3).active')).toBeVisible();

    // Verify upload UI
    await expect(page.locator('input[type="file"], .file-upload')).toBeVisible();
    await expect(page.locator('text=/Upload photos/i, text=/Add photos/i')).toBeVisible();

    // Mock file upload (2 photos)
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles([
      {
        name: 'roof-leak-1.jpg',
        mimeType: 'image/jpeg',
        buffer: Buffer.from('fake-image-data-leak-ceiling'),
      },
      {
        name: 'roof-leak-2.jpg',
        mimeType: 'image/jpeg',
        buffer: Buffer.from('fake-image-data-leak-exterior'),
      },
    ]);

    // Wait for upload to complete
    await page.waitForSelector('.photo-preview, .uploaded-photo', { timeout: 5000 });

    // Verify 2 photos uploaded
    const uploadedPhotos = page.locator('.photo-preview, .uploaded-photo');
    await expect(uploadedPhotos).toHaveCount(2);

    // Verify remove button on each photo
    await expect(uploadedPhotos.first().locator('.remove-btn, button:has-text("Remove")')).toBeVisible();

    const step3Time = Date.now();
    await page.click('button:has-text("Next")');
    await page.waitForSelector('.wizard-step-4, .budget-step', { timeout: 5000 });
    const step3Duration = Date.now() - step3Time;
    expect(step3Duration).toBeLessThan(300);

    // Step 3.4: Set Budget
    await expect(page.locator('.wizard-step-4, .budget-step')).toBeVisible();
    await expect(page.locator('.stepper .step:nth-child(4).active')).toBeVisible();

    // Verify budget UI
    await expect(page.locator('.budget-slider, input[type="range"]')).toBeVisible();
    await expect(page.locator('.budget-display, .budget-value')).toBeVisible();

    // Set budget to $2000
    const budgetSlider = page.locator('.budget-slider, input[type="range"]');
    await budgetSlider.fill('2000');

    // Verify budget display updates
    await expect(page.locator('.budget-display, .budget-value')).toContainText('2000');

    // Verify budget range info (min/max labels)
    await expect(page.locator('text=/\\$500/i')).toBeVisible(); // Min
    await expect(page.locator('text=/\\$10,?000/i')).toBeVisible(); // Max

    const step4Time = Date.now();
    await page.click('button:has-text("Next")');
    await page.waitForSelector('.wizard-step-5, .timing-step', { timeout: 5000 });
    const step4Duration = Date.now() - step4Time;
    expect(step4Duration).toBeLessThan(300);

    // Step 3.5: Timing & Location
    await expect(page.locator('.wizard-step-5, .timing-step')).toBeVisible();
    await expect(page.locator('.stepper .step:nth-child(5).active')).toBeVisible();

    // Verify timeframe options
    await expect(page.locator('.timeframe-options, .timing-options')).toBeVisible();
    await expect(page.locator('.timeframe-option:has-text("ASAP"), .timing-option:has-text("ASAP")')).toBeVisible();
    await expect(page.locator('.timeframe-option:has-text("Within 1 week")')).toBeVisible();
    await expect(page.locator('.timeframe-option:has-text("Within 1 month")')).toBeVisible();

    // Select "Within 1 week"
    await page.click('.timeframe-option:has-text("Within 1 week")');
    await expect(page.locator('.timeframe-option:has-text("Within 1 week").selected')).toBeVisible();

    // Verify location (should use geolocation)
    await expect(page.locator('.location-display, .location-info')).toBeVisible();
    const locationText = await page.locator('.location-display, .location-info').textContent();
    expect(locationText).toBeTruthy();

    // Submit button should be enabled
    await expect(page.locator('button:has-text("Submit Job"), button:has-text("Submit")')).toBeEnabled();

    // Verify touch target
    await verifyTouchTargetSize(page, 'button:has-text("Submit Job"), button:has-text("Submit")');

    const submitTime = Date.now();
    await page.click('button:has-text("Submit Job"), button:has-text("Submit")');

    // Step 4: Match Results
    await waitForScreenTransition(page, '/match-results');
    const matchTime = Date.now() - submitTime;
    console.log(`Match algorithm time: ${matchTime}ms`);
    expect(matchTime).toBeLessThan(5000); // Target: <5s for matching

    // Verify match results displayed
    await expect(page.locator('.match-results, .contractor-list')).toBeVisible();

    // Verify at least 1 match
    const matchCards = page.locator('.contractor-card, .match-card');
    const matchCount = await matchCards.count();
    expect(matchCount).toBeGreaterThanOrEqual(1);
    console.log(`Found ${matchCount} contractor matches`);

    // Verify match card structure
    const firstMatch = matchCards.first();
    await expect(firstMatch.locator('.contractor-name, .company-name')).toBeVisible();
    await expect(firstMatch.locator('.confidence-score, .match-score')).toBeVisible();
    await expect(firstMatch.locator('.distance, .location')).toBeVisible();

    // Verify confidence score format (e.g., "92%" or "High Match")
    const confidenceText = await firstMatch.locator('.confidence-score, .match-score').textContent();
    expect(confidenceText).toMatch(/\d+%|High|Medium|Low/);

    // Verify badges
    const badges = firstMatch.locator('.badge, .verification-badge');
    const badgeCount = await badges.count();
    expect(badgeCount).toBeGreaterThanOrEqual(0); // May have 0+ badges

    // Step 5: View Contractor Profile
    await verifyTouchTargetSize(page, '.contractor-card:first-child, .match-card:first-child');
    await firstMatch.click();

    await waitForScreenTransition(page, /\/contractor\/\w+/);
    await expect(page.locator('.profile-header, .contractor-profile')).toBeVisible();

    // Verify profile content
    await expect(page.locator('.profile-header .contractor-name, .company-name')).toBeVisible();
    await expect(page.locator('.services, .service-chips')).toBeVisible();
    await expect(page.locator('.location, .map')).toBeVisible();

    // Verify action buttons
    await expect(page.locator('.btn-message, button:has-text("Message")')).toBeVisible();
    await expect(page.locator('.btn-call, button:has-text("Call")')).toBeVisible();

    // Step 6: Send Message
    await verifyTouchTargetSize(page, '.btn-message, button:has-text("Message")');
    await page.click('.btn-message, button:has-text("Message")');

    await waitForScreenTransition(page, /\/messaging\/\w+/);
    await expect(page.locator('.messaging-container, .chat-container')).toBeVisible();

    // Verify message context (job details should be pre-populated)
    const contextCard = page.locator('.message-context, .job-context');
    if (await contextCard.isVisible()) {
      await expect(contextCard).toContainText('Roofing');
      await expect(contextCard).toContainText('2000');
    }

    // Send message
    const messageText = 'Hi, I submitted a job request for roof repair. Can you provide a quote?';
    await page.fill('.message-input, textarea[placeholder*="message"]', messageText);
    await page.click('.btn-send, button:has-text("Send")');

    // Verify message sent
    await expect(page.locator(`.message-bubble:has-text("${messageText}")`)).toBeVisible();
    await expect(page.locator('.message-bubble .timestamp').last()).toBeVisible();

    // State Validation
    await page.reload();

    // Verify job saved to localStorage
    const savedJobs = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('postedJobs') || '[]');
    });
    expect(savedJobs.length).toBeGreaterThanOrEqual(1);

    const lastJob = savedJobs[savedJobs.length - 1];
    expect(lastJob.category).toBe('Roofing');
    expect(lastJob.description).toContain('roof repair');
    expect(lastJob.budget).toBe(2000);
    expect(lastJob.timeframe).toContain('1 week');
    expect(lastJob.photos).toHaveLength(2);

    // Verify message thread persists
    await expect(page.locator(`.message-bubble:has-text("${messageText}")`)).toBeVisible();

    // Performance Validation
    await verifyPerformance(page, { lcp: 2500, fid: 100, cls: 0.1 });
  });

  /**
   * Scenario 2.2: Edge Case - Required Field Validation
   *
   * Tests:
   * - Cannot proceed without category selection
   * - Cannot proceed without description (min chars)
   * - Photos are optional (can skip)
   * - Budget has default value
   * - Timeframe required
   */
  test('Scenario 2.2: Edge Case - Required Field Validation', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await expect(page).toHaveURL('/home');

    await page.click('button:has-text("Post a Job"), .cta-post-job');
    await expect(page).toHaveURL('/post-job');

    // Step 1: Category - Try to proceed without selection
    await expect(page.locator('button:has-text("Next")')).toBeDisabled();

    // Select category
    await page.click('.category-tile:has-text("Plumbing")');
    await expect(page.locator('button:has-text("Next")')).toBeEnabled();
    await page.click('button:has-text("Next")');

    // Step 2: Description - Try to proceed without text
    await expect(page.locator('.wizard-step-2, .describe-step')).toBeVisible();
    await expect(page.locator('button:has-text("Next")')).toBeDisabled();

    // Enter insufficient text (< 20 chars)
    await page.fill('textarea[placeholder*="Describe"]', 'Fix leak');
    await expect(page.locator('button:has-text("Next")')).toBeDisabled();

    // Verify error message or char count warning
    const hasError = await page.locator('.error-message, .validation-error').isVisible();
    const hasCharCount = await page.locator('.char-count').isVisible();
    expect(hasError || hasCharCount).toBeTruthy();

    // Enter sufficient text (>= 20 chars)
    await page.fill('textarea[placeholder*="Describe"]', 'Leaking pipe under kitchen sink needs immediate repair.');
    await expect(page.locator('button:has-text("Next")')).toBeEnabled();
    await page.click('button:has-text("Next")');

    // Step 3: Photos - Skip is allowed
    await expect(page.locator('.wizard-step-3, .photos-step')).toBeVisible();

    // Both Next and Skip should be visible
    const hasNext = await page.locator('button:has-text("Next")').isVisible();
    const hasSkip = await page.locator('button:has-text("Skip")').isVisible();
    expect(hasNext || hasSkip).toBeTruthy();

    // Skip photos
    if (hasSkip) {
      await page.click('button:has-text("Skip")');
    } else {
      await page.click('button:has-text("Next")');
    }

    // Step 4: Budget - Should have default value
    await expect(page.locator('.wizard-step-4, .budget-step')).toBeVisible();

    // Verify slider has value
    const budgetValue = await page.locator('.budget-slider, input[type="range"]').inputValue();
    expect(parseInt(budgetValue)).toBeGreaterThan(0);

    await page.click('button:has-text("Next")');

    // Step 5: Timeframe - Try to proceed without selection
    await expect(page.locator('.wizard-step-5, .timing-step')).toBeVisible();
    await expect(page.locator('button:has-text("Submit")')).toBeDisabled();

    // Select timeframe
    await page.click('.timeframe-option:first-child');
    await expect(page.locator('button:has-text("Submit")')).toBeEnabled();

    // Submit
    await page.click('button:has-text("Submit")');
    await waitForScreenTransition(page, '/match-results');

    // Verify job posted successfully without photos
    const savedJobs = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('postedJobs') || '[]');
    });
    const lastJob = savedJobs[savedJobs.length - 1];
    expect(lastJob.photos).toHaveLength(0);
  });

  /**
   * Scenario 2.3: Edge Case - No Matches Found
   *
   * Tests:
   * - Submit job with very specific/rare requirements
   * - Empty state displayed when no matches
   * - Options to refine search or post publicly
   */
  test('Scenario 2.3: Edge Case - No Matches Found', async ({ page, context }) => {
    // Mock API to return no matches
    await page.route('**/api/match-contractors', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          matches: [],
          total: 0,
          message: 'No contractors found matching your requirements',
        }),
      });
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/home');

    // Complete job posting with rare category
    await page.click('button:has-text("Post a Job")');
    await page.waitForURL('/post-job');

    // Select rare category or use extreme filters
    await page.click('.category-tile:first-child');
    await page.click('button:has-text("Next")');

    await page.fill('textarea[placeholder*="Describe"]', 'Very specific rare job requirement that no contractors will match.');
    await page.click('button:has-text("Next")');

    await page.click('button:has-text("Skip"), button:has-text("Next")');

    // Set very high budget
    await page.locator('.budget-slider').fill('9999');
    await page.click('button:has-text("Next")');

    await page.click('.timeframe-option:first-child');
    await page.click('button:has-text("Submit")');

    // Wait for match results
    await waitForScreenTransition(page, '/match-results');

    // Verify empty state
    await expect(page.locator('.empty-state, .no-results')).toBeVisible();
    await expect(page.locator('text=/No contractors found/i, text=/No matches/i')).toBeVisible();

    // Verify helpful actions
    await expect(page.locator('button:has-text("Refine Search"), button:has-text("Edit Job")')).toBeVisible();
    await expect(page.locator('button:has-text("Post Publicly"), button:has-text("Expand Search")')).toBeVisible();

    // Verify illustration or icon
    const hasIllustration = await page.locator('.empty-state-icon, .empty-state-image').isVisible();
    expect(hasIllustration).toBeTruthy();

    // Test "Refine Search" action
    await page.click('button:has-text("Refine Search"), button:has-text("Edit Job")');

    // Should go back to wizard
    await expect(page).toHaveURL('/post-job');
    await expect(page.locator('.wizard-container')).toBeVisible();
  });

  /**
   * Scenario 2.4: Navigation - Back Button Through Wizard
   *
   * Tests:
   * - Back button works on each wizard step
   * - Form data preserved when going back
   * - Stepper progress updates correctly
   */
  test('Scenario 2.4: Navigation - Back Button Through Wizard Steps', async ({ page, context }) => {
    test.setTimeout(90000);

    await completeSplashAndPermissions(page, context);
    await page.goto('/home');
    await page.click('button:has-text("Post a Job")');
    await expect(page).toHaveURL('/post-job');

    // Step 1: Category
    await page.click('.category-tile:has-text("HVAC")');
    await page.click('button:has-text("Next")');

    // Step 2: Description
    const description = 'Air conditioner not cooling properly. Need diagnostic and repair.';
    await page.fill('textarea[placeholder*="Describe"]', description);
    await page.click('button:has-text("Next")');

    // Step 3: Photos
    await page.click('button:has-text("Skip"), button:has-text("Next")');

    // Step 4: Budget
    await page.locator('.budget-slider').fill('1200');
    const budgetDisplay = await page.locator('.budget-display, .budget-value').textContent();
    await page.click('button:has-text("Next")');

    // Step 5: Timing
    await page.click('.timeframe-option:has-text("ASAP")');

    // Now at step 5 - go back through all steps

    // Back to Step 4
    await page.click('button:has-text("Back"), .btn-back');
    await expect(page.locator('.wizard-step-4, .budget-step')).toBeVisible();
    await expect(page.locator('.stepper .step:nth-child(4).active')).toBeVisible();

    // Verify budget preserved
    const budgetValue = await page.locator('.budget-slider').inputValue();
    expect(budgetValue).toBe('1200');

    // Back to Step 3
    await page.click('button:has-text("Back")');
    await expect(page.locator('.wizard-step-3, .photos-step')).toBeVisible();
    await expect(page.locator('.stepper .step:nth-child(3).active')).toBeVisible();

    // Back to Step 2
    await page.click('button:has-text("Back")');
    await expect(page.locator('.wizard-step-2, .describe-step')).toBeVisible();
    await expect(page.locator('.stepper .step:nth-child(2).active')).toBeVisible();

    // Verify description preserved
    const descriptionValue = await page.locator('textarea[placeholder*="Describe"]').inputValue();
    expect(descriptionValue).toBe(description);

    // Back to Step 1
    await page.click('button:has-text("Back")');
    await expect(page.locator('.wizard-step-1, .category-selection')).toBeVisible();
    await expect(page.locator('.stepper .step:nth-child(1).active')).toBeVisible();

    // Verify category preserved
    await expect(page.locator('.category-tile:has-text("HVAC").selected')).toBeVisible();

    // Forward through wizard again
    await page.click('button:has-text("Next")'); // → Step 2
    await expect(page.locator('textarea[placeholder*="Describe"]').inputValue()).resolves.toBe(description);

    await page.click('button:has-text("Next")'); // → Step 3
    await page.click('button:has-text("Skip"), button:has-text("Next")'); // → Step 4
    await expect(page.locator('.budget-slider').inputValue()).resolves.toBe('1200');

    await page.click('button:has-text("Next")'); // → Step 5
    await expect(page.locator('.timeframe-option:has-text("ASAP").selected')).toBeVisible();

    // Submit
    await page.click('button:has-text("Submit")');
    await waitForScreenTransition(page, '/match-results');
  });

  /**
   * Scenario 2.5: Edge Case - Photo Upload Limits
   *
   * Tests:
   * - Maximum photo limit enforced (e.g., 5 photos)
   * - File size validation
   * - File type validation
   * - Remove photo functionality
   */
  test('Scenario 2.5: Edge Case - Photo Upload Limits and Validation', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/post-job');

    // Navigate to photos step
    await page.click('.category-tile:first-child');
    await page.click('button:has-text("Next")');
    await page.fill('textarea[placeholder*="Describe"]', 'Job description for photo upload testing.');
    await page.click('button:has-text("Next")');

    await expect(page.locator('.wizard-step-3, .photos-step')).toBeVisible();

    // Upload 5 photos (assuming max is 5)
    const fileInput = page.locator('input[type="file"]');
    const photos = Array.from({ length: 5 }, (_, i) => ({
      name: `photo-${i + 1}.jpg`,
      mimeType: 'image/jpeg',
      buffer: Buffer.from(`fake-image-data-${i + 1}`),
    }));

    await fileInput.setInputFiles(photos);
    await page.waitForTimeout(1000); // Wait for upload processing

    // Verify 5 photos displayed
    const uploadedPhotos = page.locator('.photo-preview, .uploaded-photo');
    await expect(uploadedPhotos).toHaveCount(5);

    // Try to upload 6th photo (should be rejected or replace existing)
    const sixthPhoto = {
      name: 'photo-6.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('fake-image-data-6'),
    };

    await fileInput.setInputFiles([sixthPhoto]);
    await page.waitForTimeout(500);

    // Should still have max 5 photos
    const photoCountAfter = await uploadedPhotos.count();
    expect(photoCountAfter).toBeLessThanOrEqual(5);

    // Verify error message if limit exceeded
    const limitError = page.locator('.error-message:has-text("maximum"), .error:has-text("limit")');
    if (await limitError.isVisible()) {
      const errorText = await limitError.textContent();
      expect(errorText).toMatch(/maximum|limit|5 photos/i);
    }

    // Test remove photo
    const firstPhoto = uploadedPhotos.first();
    await firstPhoto.locator('.remove-btn, button:has-text("Remove")').click();

    // Should now have 4 photos
    await expect(uploadedPhotos).toHaveCount(4);

    // Test invalid file type (PDF)
    const invalidFile = {
      name: 'document.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('fake-pdf-data'),
    };

    await fileInput.setInputFiles([invalidFile]);
    await page.waitForTimeout(500);

    // Should show error for invalid type
    const typeError = page.locator('.error-message:has-text("image"), .error:has-text("format")');
    if (await typeError.isVisible()) {
      await expect(typeError).toContainText(/image|format|type/i);
    }

    // Photo count should not change
    await expect(uploadedPhotos).toHaveCount(4);
  });

  /**
   * Scenario 2.6: Performance - Wizard Step Transitions
   *
   * Tests:
   * - All step transitions < 300ms
   * - Form validation responsive < 100ms
   * - Image upload feedback immediate
   */
  test('Scenario 2.6: Performance - Fast Wizard Step Transitions', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/post-job');

    const transitionTimes = [];

    // Step 1 → 2
    await page.click('.category-tile:first-child');
    const start1 = Date.now();
    await page.click('button:has-text("Next")');
    await page.waitForSelector('.wizard-step-2');
    const time1 = Date.now() - start1;
    transitionTimes.push({ from: 1, to: 2, time: time1 });
    expect(time1).toBeLessThan(300);

    // Step 2 → 3
    await page.fill('textarea[placeholder*="Describe"]', 'Quick performance test description.');
    const start2 = Date.now();
    await page.click('button:has-text("Next")');
    await page.waitForSelector('.wizard-step-3');
    const time2 = Date.now() - start2;
    transitionTimes.push({ from: 2, to: 3, time: time2 });
    expect(time2).toBeLessThan(300);

    // Step 3 → 4
    const start3 = Date.now();
    await page.click('button:has-text("Skip"), button:has-text("Next")');
    await page.waitForSelector('.wizard-step-4');
    const time3 = Date.now() - start3;
    transitionTimes.push({ from: 3, to: 4, time: time3 });
    expect(time3).toBeLessThan(300);

    // Step 4 → 5
    const start4 = Date.now();
    await page.click('button:has-text("Next")');
    await page.waitForSelector('.wizard-step-5');
    const time4 = Date.now() - start4;
    transitionTimes.push({ from: 4, to: 5, time: time4 });
    expect(time4).toBeLessThan(300);

    console.log('Wizard step transition times:', transitionTimes);

    // Test form validation responsiveness
    await page.click('.timeframe-option:first-child');

    const validationStart = Date.now();
    const isEnabled = await page.locator('button:has-text("Submit")').isEnabled();
    const validationTime = Date.now() - validationStart;

    expect(isEnabled).toBeTruthy();
    expect(validationTime).toBeLessThan(100); // Instant validation

    console.log(`Form validation time: ${validationTime}ms`);
  });

  /**
   * Scenario 2.7: Accessibility - WCAG 2.1 AA Compliance
   *
   * Tests:
   * - Keyboard navigation through wizard
   * - Screen reader labels
   * - Color contrast
   * - Touch target sizes
   */
  test('Scenario 2.7: Accessibility - Wizard WCAG Compliance', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/post-job');

    // Test keyboard navigation - Step 1
    await page.keyboard.press('Tab');
    const firstFocused = await page.evaluate(() => document.activeElement.className);
    expect(firstFocused).toBeTruthy();

    // Verify all category tiles are keyboard accessible
    let tabCount = 0;
    while (tabCount < 10) {
      await page.keyboard.press('Tab');
      tabCount++;
      const activeElement = await page.evaluate(() => ({
        tag: document.activeElement.tagName,
        text: document.activeElement.textContent,
      }));

      // Stop when we reach Next button
      if (activeElement.text && activeElement.text.includes('Next')) {
        break;
      }
    }

    // Select category with Enter key
    await page.click('.category-tile:first-child');
    await page.keyboard.press('Enter');

    // Run axe audit on Step 1
    await verifyAccessibility(page, 'Post Job - Step 1 Category');

    // Navigate to Step 2
    await page.click('button:has-text("Next")');

    // Verify form labels
    const descriptionLabel = page.locator('label[for*="description"], label:has-text("Description")');
    await expect(descriptionLabel).toBeVisible();

    // Verify textarea has aria-label or associated label
    const textarea = page.locator('textarea[placeholder*="Describe"]');
    const ariaLabel = await textarea.getAttribute('aria-label');
    const ariaLabelledBy = await textarea.getAttribute('aria-labelledby');
    expect(ariaLabel || ariaLabelledBy).toBeTruthy();

    // Color contrast
    await verifyColorContrast(page, 'label[for*="description"]', 4.5);
    await verifyColorContrast(page, 'textarea[placeholder*="Describe"]', 4.5);

    // Touch targets
    await verifyTouchTargetSize(page, 'button:has-text("Next")');
    await verifyTouchTargetSize(page, 'button:has-text("Back")');

    // Run axe audit on Step 2
    await verifyAccessibility(page, 'Post Job - Step 2 Describe');

    // Test all images have alt text
    await page.fill('textarea[placeholder*="Describe"]', 'Testing accessibility.');
    await page.click('button:has-text("Next")');

    const imagesWithoutAlt = await page.locator('img:not([alt])').count();
    expect(imagesWithoutAlt).toBe(0);
  });

  /**
   * Scenario 2.8: State Persistence - Draft Saving
   *
   * Tests:
   * - Job draft saved to localStorage
   * - Draft restored on page reload
   * - Draft cleared after submission
   */
  test('Scenario 2.8: State Persistence - Draft Job Saving', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/post-job');

    // Fill wizard partially
    await page.click('.category-tile:has-text("Electrical")');
    await page.click('button:has-text("Next")');

    const draftDescription = 'Electrical outlet not working in living room. Need electrician.';
    await page.fill('textarea[placeholder*="Describe"]', draftDescription);
    await page.click('button:has-text("Next")');

    await page.locator('.budget-slider').fill('800');

    // Reload page mid-wizard
    await page.reload();

    // Should return to Step 1 or show "Resume Draft" option
    const hasDraftPrompt = await page.locator('button:has-text("Resume Draft"), .draft-banner').isVisible();

    if (hasDraftPrompt) {
      await page.click('button:has-text("Resume Draft")');
    }

    // Verify draft data restored
    await expect(page.locator('.category-tile:has-text("Electrical").selected')).toBeVisible();

    await page.click('button:has-text("Next")');
    const restoredDescription = await page.locator('textarea[placeholder*="Describe"]').inputValue();
    expect(restoredDescription).toBe(draftDescription);

    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Skip"), button:has-text("Next")');

    const restoredBudget = await page.locator('.budget-slider').inputValue();
    expect(restoredBudget).toBe('800');

    // Complete and submit
    await page.click('button:has-text("Next")');
    await page.click('.timeframe-option:first-child');
    await page.click('button:has-text("Submit")');

    await waitForScreenTransition(page, '/match-results');

    // Verify draft cleared after submission
    const draftAfterSubmit = await page.evaluate(() => {
      return localStorage.getItem('jobDraft');
    });
    expect(draftAfterSubmit).toBeNull();
  });

  /**
   * Scenario 2.9: Network - Slow Connection Handling
   *
   * Tests:
   * - Wizard works on slow 3G
   * - Loading states during match algorithm
   * - Timeout handling
   */
  test('Scenario 2.9: Network - Slow 3G Performance', async ({ page, context }) => {
    test.setTimeout(120000); // 2 minutes for slow network

    await grantAllPermissions(context);

    // Set slow 3G network
    await setNetworkConditions(page, 'slow-3g');

    await page.goto('/');
    await completeSplashAndPermissions(page, context);

    // Measure page load on slow network
    const loadStart = Date.now();
    await page.goto('/post-job');
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    const loadTime = Date.now() - loadStart;
    console.log(`Post Job wizard load time on slow 3G: ${loadTime}ms`);

    // Should load within reasonable time even on 3G
    expect(loadTime).toBeLessThan(10000); // <10s on slow 3G

    // Complete wizard quickly
    await page.click('.category-tile:first-child');
    await page.click('button:has-text("Next")');
    await page.fill('textarea[placeholder*="Describe"]', 'Testing slow network.');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Skip"), button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('.timeframe-option:first-child');

    // Submit and verify loading state
    await page.click('button:has-text("Submit")');

    // Should show loading indicator
    const loadingIndicator = page.locator('.loading, .spinner, .progress-indicator');
    await expect(loadingIndicator).toBeVisible({ timeout: 1000 });

    // Wait for results
    await waitForScreenTransition(page, '/match-results', 30000);

    // Verify results loaded
    await expect(page.locator('.match-results, .contractor-list')).toBeVisible();
  });

  /**
   * Scenario 2.10: Budget Edge Cases
   *
   * Tests:
   * - Minimum budget enforcement
   * - Maximum budget handling
   * - Budget formatting (commas, currency symbol)
   */
  test('Scenario 2.10: Edge Case - Budget Extremes and Formatting', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/post-job');

    // Navigate to budget step
    await page.click('.category-tile:first-child');
    await page.click('button:has-text("Next")');
    await page.fill('textarea[placeholder*="Describe"]', 'Budget testing job.');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Skip"), button:has-text("Next")');

    await expect(page.locator('.wizard-step-4, .budget-step')).toBeVisible();

    // Test minimum budget
    const budgetSlider = page.locator('.budget-slider, input[type="range"]');
    const minBudget = await budgetSlider.getAttribute('min');
    await budgetSlider.fill(minBudget);

    const displayMin = await page.locator('.budget-display, .budget-value').textContent();
    expect(displayMin).toContain(minBudget);

    // Test maximum budget
    const maxBudget = await budgetSlider.getAttribute('max');
    await budgetSlider.fill(maxBudget);

    const displayMax = await page.locator('.budget-display, .budget-value').textContent();
    expect(displayMax).toContain(maxBudget);

    // Verify currency formatting (should include $ and commas for 1000+)
    await budgetSlider.fill('5000');
    const formatted5k = await page.locator('.budget-display, .budget-value').textContent();
    expect(formatted5k).toMatch(/\$5,000|\$5000/);

    // Continue to verify budget persists
    await page.click('button:has-text("Next")');
    await page.click('.timeframe-option:first-child');
    await page.click('button:has-text("Submit")');

    await waitForScreenTransition(page, '/match-results');

    // Verify budget in saved job
    const savedJobs = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('postedJobs') || '[]');
    });
    const lastJob = savedJobs[savedJobs.length - 1];
    expect(lastJob.budget).toBe(5000);
  });
});
