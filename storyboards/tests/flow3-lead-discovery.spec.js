/**
 * Flow 3: Lead Discovery Flow (Contractor)
 *
 * User Story: As a contractor, I want to browse available job leads and unlock contact info
 *
 * Flow Path:
 * Home Feed → Browse Leads → Lead Preview (Paywall) → Unlock Lead → Contact Homeowner
 *
 * Test Coverage:
 * - Happy path: Browse leads, unlock, contact homeowner
 * - Paywall: Preview limits, unlock pricing, payment flow
 * - Filtering: Category, location, budget filters
 * - Lead quality: Distance, match score, job details
 * - Subscription: Per-lead vs subscription pricing
 * - State: Unlocked leads persistence, purchase history
 */

const { test, expect } = require('@playwright/test');
const {
  grantAllPermissions,
  completeSplashAndPermissions,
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
} = require('./test-helpers');

test.describe('Flow 3: Lead Discovery Flow (Contractor)', () => {
  test.beforeEach(async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    // Set contractor role in localStorage
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'contractor');
      localStorage.setItem('contractorProfile', JSON.stringify({
        id: 'contractor-123',
        name: 'ABC Roofing',
        services: ['Roofing', 'Gutters'],
        verified: true,
        subscriptionType: null, // Free tier initially
      }));
    });
  });

  /**
   * Scenario 3.1: Happy Path - Browse, Unlock, Contact
   *
   * Steps:
   * 1. Navigate to Home Feed (contractor view)
   * 2. Tap "Browse Leads"
   * 3. View lead preview (blurred contact info)
   * 4. Tap "Unlock Lead" and complete payment
   * 5. View full lead details with contact info
   * 6. Contact homeowner via message
   *
   * Expected:
   * - Lead preview shows partial info (category, distance, budget)
   * - Paywall enforces contact info blur
   * - Payment flow completes successfully
   * - Unlocked lead saved to "My Leads"
   * - Message sent to homeowner
   */
  test('Scenario 3.1: Happy Path - Browse, Unlock, and Contact Lead', async ({ page, context }) => {
    test.setTimeout(90000);

    await completeSplashAndPermissions(page, context);
    await expect(page).toHaveURL('/home');

    // Step 1: Verify contractor home feed
    await expect(page.locator('.contractor-home, .home-feed')).toBeVisible();
    await expect(page.locator('text=/Browse Leads/i, .cta-browse-leads')).toBeVisible();

    // Verify contractor-specific sections
    await expect(page.locator('.section:has-text("Available Leads")')).toBeVisible();
    await expect(page.locator('.section:has-text("My Leads")')).toBeVisible();

    // Step 2: Browse Leads
    await verifyTouchTargetSize(page, 'button:has-text("Browse Leads"), .cta-browse-leads');
    await page.click('button:has-text("Browse Leads"), .cta-browse-leads');

    await waitForScreenTransition(page, '/leads');
    await expect(page.locator('.leads-container, .lead-list')).toBeVisible();

    // Verify lead cards displayed
    const leadCards = page.locator('.lead-card, .lead-preview');
    const leadCount = await leadCards.count();
    expect(leadCount).toBeGreaterThanOrEqual(1);
    console.log(`Found ${leadCount} available leads`);

    // Step 3: Examine Lead Preview
    const firstLead = leadCards.first();

    // Verify preview shows partial info
    await expect(firstLead.locator('.job-category, .category')).toBeVisible();
    await expect(firstLead.locator('.distance, .location')).toBeVisible();
    await expect(firstLead.locator('.budget, .price')).toBeVisible();
    await expect(firstLead.locator('.timeframe, .urgency')).toBeVisible();

    // Verify contact info is blurred/hidden
    const hasBlurredContact = await firstLead.locator('.blurred, .contact-hidden, .paywall-blur').isVisible();
    expect(hasBlurredContact).toBeTruthy();

    // Verify anonymized map (shows area, not exact address)
    const hasMap = await firstLead.locator('.map-preview, .location-map').isVisible();
    if (hasMap) {
      // Map should show general area (circle) not exact pin
      const mapType = await firstLead.locator('.map-preview, .location-map').getAttribute('data-type');
      expect(mapType).toMatch(/circle|area|radius/);
    }

    // Verify unlock price displayed
    await expect(firstLead.locator('.unlock-price, .price-tag')).toBeVisible();
    const unlockPrice = await firstLead.locator('.unlock-price, .price-tag').textContent();
    expect(unlockPrice).toMatch(/\$\d+|\d+/);

    // Verify unlock button
    await expect(firstLead.locator('button:has-text("Unlock"), .btn-unlock')).toBeVisible();
    await verifyTouchTargetSize(page, '.lead-card:first-child button:has-text("Unlock")');

    // Step 4: Unlock Lead
    await firstLead.locator('button:has-text("Unlock"), .btn-unlock').click();

    // Should show payment modal/screen
    await expect(page.locator('.payment-modal, .checkout-modal, .paywall-modal')).toBeVisible({ timeout: 5000 });

    // Verify payment options
    await expect(page.locator('.payment-options, .payment-methods')).toBeVisible();
    await expect(page.locator('button:has-text("Apple Pay"), .btn-apple-pay')).toBeVisible();
    await expect(page.locator('button:has-text("Google Pay"), .btn-google-pay')).toBeVisible();
    await expect(page.locator('button:has-text("Card"), .btn-card')).toBeVisible();

    // Verify pricing tabs (Per-lead vs Subscription)
    const hasTabs = await page.locator('.tabs, .pricing-tabs').isVisible();
    if (hasTabs) {
      await expect(page.locator('.tab:has-text("Per-lead")')).toBeVisible();
      await expect(page.locator('.tab:has-text("Subscription")')).toBeVisible();
    }

    // Verify ROI microcopy
    const hasROICopy = await page.locator('text=/ROI|return|value/i').isVisible();
    expect(hasROICopy).toBeTruthy();

    // Mock payment success
    await page.route('**/api/process-payment', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          transactionId: 'txn_test_123',
          leadId: 'lead_abc_456',
          amount: 12.00,
        }),
      });
    });

    // Complete payment (Apple Pay)
    const paymentStart = Date.now();
    await page.click('button:has-text("Apple Pay"), .btn-apple-pay');

    // Wait for payment to process
    await page.waitForSelector('.payment-success, .success-message', { timeout: 10000 });
    const paymentTime = Date.now() - paymentStart;
    console.log(`Payment processing time: ${paymentTime}ms`);

    // Verify success message
    await expect(page.locator('.payment-success, .success-message')).toBeVisible();
    await expect(page.locator('text=/Success|Unlocked|Receipt/i')).toBeVisible();

    // Step 5: View Full Lead Details
    // Modal should close and lead should now be unlocked
    await page.waitForSelector('.payment-modal, .checkout-modal', { state: 'hidden', timeout: 5000 });

    // Lead card should now show full details
    await expect(firstLead.locator('.homeowner-name, .contact-name')).toBeVisible();
    await expect(firstLead.locator('.phone, .phone-number')).toBeVisible();
    await expect(firstLead.locator('.address, .full-address')).toBeVisible();

    // No blur overlay
    const stillBlurred = await firstLead.locator('.blurred, .paywall-blur').isVisible();
    expect(stillBlurred).toBeFalsy();

    // Exact location on map
    if (hasMap) {
      const mapTypeAfter = await firstLead.locator('.map-preview, .location-map').getAttribute('data-type');
      expect(mapTypeAfter).toMatch(/pin|exact|marker/);
    }

    // Step 6: Contact Homeowner
    await expect(firstLead.locator('button:has-text("Message"), .btn-message')).toBeVisible();
    await verifyTouchTargetSize(page, '.lead-card:first-child button:has-text("Message")');

    await firstLead.locator('button:has-text("Message"), .btn-message').click();

    await waitForScreenTransition(page, /\/messaging\/\w+/);

    // Verify message context
    await expect(page.locator('.messaging-container, .chat-container')).toBeVisible();

    // Job context should be visible
    const contextCard = page.locator('.job-context, .lead-context');
    if (await contextCard.isVisible()) {
      await expect(contextCard.locator('.job-category')).toBeVisible();
      await expect(contextCard.locator('.budget')).toBeVisible();
    }

    // Send message
    const messageText = 'Hi! I saw your job posting and would love to provide a quote. When would be a good time to discuss?';
    await page.fill('.message-input, textarea[placeholder*="message"]', messageText);
    await page.click('.btn-send, button:has-text("Send")');

    await expect(page.locator(`.message-bubble:has-text("${messageText}")`)).toBeVisible();

    // State Validation
    await page.reload();

    // Verify unlocked lead saved
    const unlockedLeads = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('unlockedLeads') || '[]');
    });
    expect(unlockedLeads.length).toBeGreaterThanOrEqual(1);

    const unlockedLead = unlockedLeads[0];
    expect(unlockedLead.contactName).toBeTruthy();
    expect(unlockedLead.phone).toBeTruthy();
    expect(unlockedLead.address).toBeTruthy();

    // Verify purchase history
    const purchases = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('purchaseHistory') || '[]');
    });
    expect(purchases.length).toBeGreaterThanOrEqual(1);
    expect(purchases[0].transactionId).toBe('txn_test_123');

    // Performance Validation
    await verifyPerformance(page, { lcp: 2500, fid: 100, cls: 0.1 });
  });

  /**
   * Scenario 3.2: Paywall - Subscription vs Per-Lead Pricing
   *
   * Tests:
   * - Both pricing options displayed
   * - Subscription benefits shown
   * - Cost comparison (per-lead math vs monthly)
   * - Switch between tabs
   */
  test('Scenario 3.2: Paywall - Compare Subscription and Per-Lead Pricing', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/leads');

    const firstLead = page.locator('.lead-card, .lead-preview').first();
    await firstLead.locator('button:has-text("Unlock"), .btn-unlock').click();

    await expect(page.locator('.payment-modal, .paywall-modal')).toBeVisible();

    // Verify tabs
    const perLeadTab = page.locator('.tab:has-text("Per-lead"), .pricing-tab:has-text("Per-lead")');
    const subscriptionTab = page.locator('.tab:has-text("Subscription"), .pricing-tab:has-text("Subscription")');

    await expect(perLeadTab).toBeVisible();
    await expect(subscriptionTab).toBeVisible();

    // Per-lead should be active by default
    await expect(perLeadTab).toHaveClass(/active|selected/);

    // Verify per-lead pricing
    await expect(page.locator('.price:has-text("$12"), .per-lead-price')).toBeVisible();
    await expect(page.locator('text=/per lead|one-time/i')).toBeVisible();

    // Verify payment buttons
    await expect(page.locator('button:has-text("Apple Pay")')).toBeVisible();
    await expect(page.locator('button:has-text("Google Pay")')).toBeVisible();

    // Switch to Subscription tab
    await subscriptionTab.click();
    await expect(subscriptionTab).toHaveClass(/active|selected/);

    // Verify subscription pricing
    await expect(page.locator('.price:has-text("$"), .subscription-price')).toBeVisible();
    await expect(page.locator('text=/per month|monthly/i')).toBeVisible();

    // Verify subscription benefits
    await expect(page.locator('text=/unlimited|unlimited leads/i')).toBeVisible();
    await expect(page.locator('text=/priority|priority support/i')).toBeVisible();
    await expect(page.locator('text=/save|savings|discount/i')).toBeVisible();

    // Verify ROI calculation
    const hasROICalc = await page.locator('.roi-calculator, .savings-info').isVisible();
    if (hasROICalc) {
      await expect(page.locator('text=/3 leads|break even/i')).toBeVisible();
    }

    // Switch back to Per-lead
    await perLeadTab.click();
    await expect(perLeadTab).toHaveClass(/active|selected/);
    await expect(page.locator('.price:has-text("$12")')).toBeVisible();

    // Verify no subscription-only content
    const hasUnlimited = await page.locator('text=/unlimited/i').isVisible();
    expect(hasUnlimited).toBeFalsy();
  });

  /**
   * Scenario 3.3: Filtering - Category, Location, Budget
   *
   * Tests:
   * - Filter by job category
   * - Filter by distance/location
   * - Filter by budget range
   * - Multiple filters combined
   * - Filter reset
   */
  test('Scenario 3.3: Filtering - Narrow Down Lead List', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/leads');

    // Wait for leads to load
    await expect(page.locator('.leads-container')).toBeVisible();
    const initialLeadCount = await page.locator('.lead-card').count();
    console.log(`Initial lead count: ${initialLeadCount}`);

    // Open filters
    await page.click('button:has-text("Filters"), .btn-filters, .filter-toggle');
    await expect(page.locator('.filters-panel, .filter-modal')).toBeVisible();

    // Category Filter
    await expect(page.locator('.filter-group:has-text("Category")')).toBeVisible();
    await page.click('.filter-option:has-text("Roofing"), input[value="Roofing"]');

    // Apply filters
    await page.click('button:has-text("Apply"), .btn-apply-filters');
    await page.waitForTimeout(500); // Wait for filter to apply

    // Verify filtered results
    const filteredCountCategory = await page.locator('.lead-card').count();
    console.log(`After category filter: ${filteredCountCategory} leads`);

    // All visible leads should be Roofing
    const leadCategories = await page.locator('.lead-card .category').allTextContents();
    leadCategories.forEach((category) => {
      expect(category).toContain('Roof');
    });

    // Open filters again for distance
    await page.click('button:has-text("Filters"), .btn-filters');
    await expect(page.locator('.filters-panel, .filter-modal')).toBeVisible();

    // Distance Filter
    await expect(page.locator('.filter-group:has-text("Distance"), .filter-group:has-text("Location")')).toBeVisible();

    // Set distance to 10 miles
    const distanceSlider = page.locator('.distance-slider, input[name="distance"]');
    await distanceSlider.fill('10');

    // Verify distance display updates
    await expect(page.locator('text=/10 miles|10 mi/i')).toBeVisible();

    await page.click('button:has-text("Apply")');
    await page.waitForTimeout(500);

    const filteredCountDistance = await page.locator('.lead-card').count();
    console.log(`After distance filter: ${filteredCountDistance} leads`);

    // Verify all distances <= 10 miles
    const distances = await page.locator('.lead-card .distance').allTextContents();
    distances.forEach((dist) => {
      const miles = parseFloat(dist.match(/[\d.]+/)?.[0] || '0');
      expect(miles).toBeLessThanOrEqual(10);
    });

    // Budget Filter
    await page.click('button:has-text("Filters")');
    await expect(page.locator('.filter-group:has-text("Budget")')).toBeVisible();

    // Set budget min $1000, max $5000
    await page.locator('.budget-min, input[name="budgetMin"]').fill('1000');
    await page.locator('.budget-max, input[name="budgetMax"]').fill('5000');

    await page.click('button:has-text("Apply")');
    await page.waitForTimeout(500);

    const filteredCountBudget = await page.locator('.lead-card').count();
    console.log(`After budget filter: ${filteredCountBudget} leads`);

    // Verify all budgets in range
    const budgets = await page.locator('.lead-card .budget').allTextContents();
    budgets.forEach((budget) => {
      const amount = parseFloat(budget.replace(/[$,]/g, ''));
      expect(amount).toBeGreaterThanOrEqual(1000);
      expect(amount).toBeLessThanOrEqual(5000);
    });

    // Reset Filters
    await page.click('button:has-text("Filters")');
    await page.click('button:has-text("Reset"), .btn-reset-filters');

    await page.waitForTimeout(500);
    const resetCount = await page.locator('.lead-card').count();
    console.log(`After reset: ${resetCount} leads`);
    expect(resetCount).toBe(initialLeadCount);
  });

  /**
   * Scenario 3.4: Lead Quality - Match Score and Distance
   *
   * Tests:
   * - Leads sorted by match score
   * - Distance displayed accurately
   * - Match score indicators (High/Medium/Low)
   * - Job relevance to contractor services
   */
  test('Scenario 3.4: Lead Quality - Match Score Accuracy', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);

    // Set contractor services
    await page.evaluate(() => {
      localStorage.setItem('contractorProfile', JSON.stringify({
        id: 'contractor-123',
        name: 'ABC Roofing',
        services: ['Roofing', 'Gutters', 'Siding'],
        location: { lat: 37.7749, lng: -122.4194 },
        verified: true,
      }));
    });

    await page.goto('/leads');
    await expect(page.locator('.leads-container')).toBeVisible();

    // Verify leads have match scores
    const leadCards = page.locator('.lead-card');
    const count = await leadCards.count();

    for (let i = 0; i < Math.min(count, 3); i++) {
      const lead = leadCards.nth(i);

      // Match score present
      const hasMatchScore = await lead.locator('.match-score, .confidence').isVisible();
      expect(hasMatchScore).toBeTruthy();

      // Match score format (percentage or label)
      const scoreText = await lead.locator('.match-score, .confidence').textContent();
      expect(scoreText).toMatch(/\d+%|High|Medium|Low/);

      // Distance present
      const hasDistance = await lead.locator('.distance, .location').isVisible();
      expect(hasDistance).toBeTruthy();

      // Distance format
      const distText = await lead.locator('.distance, .location').textContent();
      expect(distText).toMatch(/\d+\.?\d* (mi|miles|km)/);

      // Category should match contractor services
      const category = await lead.locator('.category, .job-category').textContent();
      const matchesServices = ['Roof', 'Gutter', 'Siding'].some((service) =>
        category.includes(service)
      );

      if (matchesServices) {
        // High relevance should have high match score
        if (scoreText.includes('High') || parseInt(scoreText) > 80) {
          console.log(`✓ Lead ${i + 1}: High match for relevant category "${category}"`);
        }
      }
    }

    // Verify leads sorted by match score (highest first)
    const matchScores = await page.evaluate(() => {
      const cards = document.querySelectorAll('.lead-card');
      return Array.from(cards).map((card) => {
        const scoreEl = card.querySelector('.match-score, .confidence');
        const scoreText = scoreEl?.textContent || '';
        const match = scoreText.match(/(\d+)%/);
        return match ? parseInt(match[1]) : 0;
      });
    });

    console.log('Match scores in order:', matchScores);

    // Scores should be in descending order (mostly)
    for (let i = 0; i < matchScores.length - 1; i++) {
      if (matchScores[i] > 0 && matchScores[i + 1] > 0) {
        expect(matchScores[i]).toBeGreaterThanOrEqual(matchScores[i + 1] - 5); // Allow 5% tolerance
      }
    }
  });

  /**
   * Scenario 3.5: Edge Case - No Available Leads
   *
   * Tests:
   * - Empty state when no leads match
   * - Helpful messaging
   * - Suggestions to adjust filters
   */
  test('Scenario 3.5: Edge Case - No Available Leads Empty State', async ({ page, context }) => {
    // Mock API to return empty leads
    await page.route('**/api/contractor/leads', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          leads: [],
          total: 0,
          message: 'No leads available at this time',
        }),
      });
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/leads');

    // Verify empty state
    await expect(page.locator('.empty-state, .no-leads')).toBeVisible();
    await expect(page.locator('text=/No leads|No available leads/i')).toBeVisible();

    // Verify helpful message
    await expect(page.locator('text=/check back later|adjust filters|expand search/i')).toBeVisible();

    // Verify illustration
    const hasIllustration = await page.locator('.empty-state-icon, .empty-state-image').isVisible();
    expect(hasIllustration).toBeTruthy();

    // Verify action buttons
    await expect(page.locator('button:has-text("Adjust Filters"), button:has-text("Expand Search")')).toBeVisible();
    await expect(page.locator('button:has-text("Refresh"), button:has-text("Reload")')).toBeVisible();

    // Test refresh action
    await page.click('button:has-text("Refresh"), button:has-text("Reload")');
    await page.waitForTimeout(500);

    // Should re-fetch leads
    await expect(page.locator('.empty-state, .no-leads')).toBeVisible();
  });

  /**
   * Scenario 3.6: State - Already Unlocked Lead
   *
   * Tests:
   * - Previously unlocked lead shows full details immediately
   * - No paywall for already purchased leads
   * - "Unlocked" badge displayed
   */
  test('Scenario 3.6: State - Previously Unlocked Lead Access', async ({ page, context }) => {
    // Pre-populate unlocked leads
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('unlockedLeads', JSON.stringify([
        {
          leadId: 'lead_789',
          category: 'Plumbing',
          contactName: 'Jane Smith',
          phone: '+1-555-123-4567',
          address: '123 Main St, San Francisco, CA 94102',
          budget: 1500,
          timeframe: 'Within 1 week',
          unlockedAt: new Date().toISOString(),
        },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/leads');

    // Find the unlocked lead
    const unlockedLead = page.locator('.lead-card:has-text("Plumbing")').first();

    // Should show "Unlocked" badge
    await expect(unlockedLead.locator('.badge:has-text("Unlocked"), .unlocked-badge')).toBeVisible();

    // Should show full contact details (not blurred)
    await expect(unlockedLead.locator('.contact-name, .homeowner-name')).toBeVisible();
    await expect(unlockedLead.locator('.phone')).toBeVisible();
    await expect(unlockedLead.locator('.address')).toBeVisible();

    // No blur overlay
    const isBlurred = await unlockedLead.locator('.blurred, .paywall-blur').isVisible();
    expect(isBlurred).toBeFalsy();

    // No "Unlock" button, should have "Message" button
    const hasUnlockBtn = await unlockedLead.locator('button:has-text("Unlock")').isVisible();
    expect(hasUnlockBtn).toBeFalsy();

    await expect(unlockedLead.locator('button:has-text("Message"), .btn-message')).toBeVisible();

    // Verify exact location on map
    const mapType = await unlockedLead.locator('.map-preview').getAttribute('data-type');
    expect(mapType).toMatch(/pin|exact|marker/);
  });

  /**
   * Scenario 3.7: Accessibility - Lead Cards and Paywall
   *
   * Tests:
   * - Keyboard navigation through lead list
   * - Screen reader labels
   * - Color contrast
   * - Touch targets
   */
  test('Scenario 3.7: Accessibility - WCAG 2.1 AA Compliance', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/leads');

    // Run axe audit
    await verifyAccessibility(page, 'Lead Discovery - Browse Leads');

    // Keyboard navigation
    await page.keyboard.press('Tab');
    const firstFocused = await page.evaluate(() => document.activeElement.className);
    expect(firstFocused).toBeTruthy();

    // Tab through lead cards
    let tabCount = 0;
    while (tabCount < 5) {
      await page.keyboard.press('Tab');
      tabCount++;

      const focused = await page.evaluate(() => ({
        tag: document.activeElement.tagName,
        text: document.activeElement.textContent?.substring(0, 50),
      }));

      console.log(`Tab ${tabCount}:`, focused);
    }

    // Verify images have alt text
    const imagesWithoutAlt = await page.locator('img:not([alt])').count();
    expect(imagesWithoutAlt).toBe(0);

    // Color contrast on lead cards
    await verifyColorContrast(page, '.lead-card .category', 4.5);
    await verifyColorContrast(page, '.lead-card .budget', 4.5);

    // Touch targets
    await verifyTouchTargetSize(page, '.lead-card:first-child button:has-text("Unlock")');

    // Test paywall modal accessibility
    await page.click('.lead-card:first-child button:has-text("Unlock")');
    await expect(page.locator('.payment-modal')).toBeVisible();

    // Run axe on modal
    await verifyAccessibility(page, 'Lead Discovery - Payment Modal');

    // Verify modal has proper ARIA
    const modalRole = await page.locator('.payment-modal, .paywall-modal').getAttribute('role');
    expect(modalRole).toMatch(/dialog|modal/);

    // Verify focus trap (focus should be inside modal)
    await page.keyboard.press('Tab');
    const focusedInModal = await page.evaluate(() => {
      const activeEl = document.activeElement;
      const modal = document.querySelector('.payment-modal, .paywall-modal');
      return modal?.contains(activeEl);
    });
    expect(focusedInModal).toBeTruthy();

    // Close modal with Escape
    await page.keyboard.press('Escape');
    await expect(page.locator('.payment-modal')).not.toBeVisible();
  });

  /**
   * Scenario 3.8: Performance - Lead List Loading
   *
   * Tests:
   * - Initial load time < 2s
   * - Infinite scroll/pagination performance
   * - Image lazy loading
   */
  test('Scenario 3.8: Performance - Fast Lead List Loading', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);

    const loadStart = Date.now();
    await page.goto('/leads');
    await page.waitForSelector('.leads-container');
    const loadTime = Date.now() - loadStart;

    console.log(`Lead list load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(3000); // <3s total

    // Verify images lazy load
    const images = page.locator('.lead-card img');
    const imageCount = await images.count();

    if (imageCount > 0) {
      const firstImage = images.first();
      const loading = await firstImage.getAttribute('loading');
      expect(loading).toBe('lazy');
    }

    // Measure Core Web Vitals
    const metrics = await verifyPerformance(page, { lcp: 2500, fid: 100, cls: 0.1 });
    console.log('Lead list metrics:', metrics);

    // Test scroll performance
    const scrollStart = Date.now();
    await page.evaluate(() => window.scrollTo(0, 1000));
    await page.waitForTimeout(100);
    const scrollTime = Date.now() - scrollStart;

    expect(scrollTime).toBeLessThan(500); // Smooth scrolling
  });

  /**
   * Scenario 3.9: Network - Offline Handling
   *
   * Tests:
   * - Cached leads viewable offline
   * - Payment blocked offline with helpful message
   * - Refresh blocked offline
   */
  test('Scenario 3.9: Network - Offline Behavior', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/leads');
    await page.waitForSelector('.leads-container');

    // Cache leads
    await page.waitForTimeout(1000);

    // Go offline
    await context.setOffline(true);

    // Reload page
    await page.reload();

    // Should show cached leads
    await expect(page.locator('.leads-container')).toBeVisible();

    // Offline indicator
    await expect(page.locator('.offline-indicator, body.offline')).toBeVisible();

    // Try to unlock lead (should fail gracefully)
    const firstLead = page.locator('.lead-card').first();
    await firstLead.locator('button:has-text("Unlock")').click();

    // Should show offline message
    await expect(page.locator('.payment-modal, .offline-message')).toBeVisible();
    await expect(page.locator('text=/offline|no connection|internet/i')).toBeVisible();

    // Payment buttons should be disabled
    const paymentButtons = page.locator('.payment-modal button:has-text("Apple Pay"), button:has-text("Google Pay")');
    if (await paymentButtons.first().isVisible()) {
      await expect(paymentButtons.first()).toBeDisabled();
    }

    // Close modal
    await page.click('.payment-modal button:has-text("Close"), .btn-close-modal');

    // Go online
    await context.setOffline(false);

    // Refresh should work
    await page.click('button:has-text("Refresh"), .btn-refresh');
    await page.waitForTimeout(500);

    // Offline indicator gone
    const stillOffline = await page.locator('.offline-indicator').isVisible();
    expect(stillOffline).toBeFalsy();
  });

  /**
   * Scenario 3.10: Edge Case - Payment Failure Handling
   *
   * Tests:
   * - Payment declined error message
   * - Retry payment option
   * - Try different payment method
   */
  test('Scenario 3.10: Edge Case - Payment Failure Recovery', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/leads');

    // Mock payment failure
    await page.route('**/api/process-payment', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          error: 'Payment declined',
          message: 'Your payment method was declined. Please try a different payment method.',
        }),
      });
    });

    const firstLead = page.locator('.lead-card').first();
    await firstLead.locator('button:has-text("Unlock")').click();

    await expect(page.locator('.payment-modal')).toBeVisible();

    // Try to pay with Apple Pay
    await page.click('button:has-text("Apple Pay")');

    // Wait for error
    await expect(page.locator('.error-message, .payment-error')).toBeVisible({ timeout: 10000 });

    // Verify error message
    await expect(page.locator('text=/declined|failed|error/i')).toBeVisible();
    await expect(page.locator('text=/try again|try different method/i')).toBeVisible();

    // Payment modal should still be open
    await expect(page.locator('.payment-modal')).toBeVisible();

    // Try different payment method
    await page.click('button:has-text("Google Pay")');

    // Should attempt payment again
    await expect(page.locator('.error-message')).toBeVisible();

    // Close modal
    await page.click('button:has-text("Close"), .btn-close-modal, .close-icon');
    await expect(page.locator('.payment-modal')).not.toBeVisible();

    // Lead should still be locked
    const stillLocked = await firstLead.locator('.blurred, .paywall-blur').isVisible();
    expect(stillLocked).toBeTruthy();
  });
});
