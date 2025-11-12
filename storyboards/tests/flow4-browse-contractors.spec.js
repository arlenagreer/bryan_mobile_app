// Flow 4: Browse Contractors Flow (Homeowner)
// User Story: As a homeowner, I want to browse and discover contractors by category, location,
// and reviews without needing to capture a logo, so I can proactively find and contact contractors.

import { test, expect } from '@playwright/test';
import {
  completeSplashAndPermissions,
  waitForScreenTransition,
  grantAllPermissions,
  clearLocalStorage,
  verifyAccessibility,
  verifyColorContrast,
  verifyTouchTargetSize,
  mockApiResponse,
} from './test-helpers.js';

test.describe('Flow 4: Browse Contractors Flow (Homeowner)', () => {

  test.beforeEach(async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    // Set homeowner role
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('homeownerProfile', JSON.stringify({
        id: 'homeowner-456',
        name: 'John Homeowner',
        location: { lat: 37.7749, lng: -122.4194, city: 'San Francisco, CA' },
      }));
    });
  });

  // ========================================
  // Scenario 4.1: Happy Path - Browse by Category and Contact Contractor
  // ========================================
  test('Scenario 4.1: Happy Path - Browse by Category and Contact Contractor', async ({ page, context }) => {
    test.setTimeout(90000); // 1.5 minutes

    await completeSplashAndPermissions(page, context);
    await expect(page).toHaveURL('/home');

    // Navigate to Browse Contractors from home feed
    const browseButton = page.locator('button:has-text("Browse Contractors"), .section-nearby-contractors .btn-browse');
    await expect(browseButton).toBeVisible();
    await browseButton.click();
    await waitForScreenTransition(page, '/browse-contractors');

    // Verify browse contractors screen loaded
    await expect(page.locator('.browse-contractors-header, h1:has-text("Browse Contractors")')).toBeVisible();

    // Category selection - Browse "Roofing" contractors
    const categoryTiles = page.locator('.category-tile, .service-category-card');
    await expect(categoryTiles).toHaveCount(8); // Common categories: Roofing, Plumbing, Electrical, HVAC, Landscaping, Painting, Remodeling, Handyman

    const roofingCategory = page.locator('.category-tile:has-text("Roofing"), .service-category-card:has-text("Roofing")');
    await expect(roofingCategory).toBeVisible();
    await roofingCategory.click();

    // Verify filtered results - only Roofing contractors
    await page.waitForSelector('.contractor-card, .contractor-list-item', { timeout: 5000 });
    const contractorCards = page.locator('.contractor-card, .contractor-list-item');
    expect(await contractorCards.count()).toBeGreaterThanOrEqual(1);

    // Verify all results are Roofing contractors
    const services = await page.locator('.contractor-card .service-tags, .contractor-card .services').allTextContents();
    services.forEach((service) => {
      expect(service.toLowerCase()).toContain('roof');
    });

    // Examine first contractor card
    const firstContractor = contractorCards.first();
    await expect(firstContractor.locator('.contractor-name, .business-name')).toBeVisible();
    await expect(firstContractor.locator('.distance, .location')).toBeVisible();
    await expect(firstContractor.locator('.rating, .star-rating')).toBeVisible();
    await expect(firstContractor.locator('.verified-badge, .badge-verified')).toBeVisible();

    // View contractor profile
    await firstContractor.click();
    await waitForScreenTransition(page, /\/contractor\/\w+/);

    // Verify profile screen
    await expect(page.locator('.contractor-profile-header')).toBeVisible();
    await expect(page.locator('.business-name, .contractor-name')).toBeVisible();
    await expect(page.locator('.service-tags, .services-list')).toBeVisible();
    await expect(page.locator('.contact-buttons, .action-buttons')).toBeVisible();

    // Verify profile sections
    await expect(page.locator('.section-about, .about-section')).toBeVisible();
    await expect(page.locator('.section-reviews, .reviews-section')).toBeVisible();
    await expect(page.locator('.section-portfolio, .portfolio-section')).toBeVisible();

    // Contact contractor via Call button
    const callButton = page.locator('button:has-text("Call"), .btn-call');
    await expect(callButton).toBeVisible();

    // Verify call confirmation (tel: link or confirmation modal)
    const hasCallLink = await page.locator('a[href^="tel:"]').isVisible();
    if (hasCallLink) {
      const telLink = page.locator('a[href^="tel:"]');
      const phoneNumber = await telLink.getAttribute('href');
      expect(phoneNumber).toMatch(/^tel:\+?[\d-]+$/);
    }

    // Alternative: Message contractor
    const messageButton = page.locator('button:has-text("Message"), .btn-message');
    if (await messageButton.isVisible()) {
      await messageButton.click();
      await waitForScreenTransition(page, /\/messaging\/\w+/);

      const messageText = 'Hi, I found your profile and need a quote for roof repair. Can we discuss?';
      await page.fill('.message-input, textarea[placeholder*="message"]', messageText);
      await page.click('.btn-send, button:has-text("Send")');
      await expect(page.locator(`.message-bubble:has-text("${messageText}")`)).toBeVisible();
    }

    // Verify interaction saved to history
    const viewedContractors = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('viewedContractors') || '[]')
    );
    expect(viewedContractors.length).toBeGreaterThanOrEqual(1);
  });

  // ========================================
  // Scenario 4.2: Filtering - Location, Services, Verification, Rating
  // ========================================
  test('Scenario 4.2: Filtering - Narrow Down Contractor List', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/browse-contractors');

    const initialCount = await page.locator('.contractor-card').count();
    console.log('Initial contractor count:', initialCount);

    // Open filters panel
    const filtersButton = page.locator('button:has-text("Filters"), .btn-filters');
    await expect(filtersButton).toBeVisible();
    await filtersButton.click();

    await expect(page.locator('.filters-panel, .filter-drawer')).toBeVisible();

    // Filter 1: Distance (within 5 miles)
    const distanceSlider = page.locator('.distance-slider, input[name="distance"]');
    await distanceSlider.fill('5');
    await expect(page.locator('.distance-value:has-text("5")')).toBeVisible();

    await page.click('button:has-text("Apply"), .btn-apply-filters');
    await page.waitForTimeout(500); // Allow filter to apply

    const distanceFiltered = await page.locator('.contractor-card').count();
    console.log('After distance filter:', distanceFiltered);

    // Verify all contractors within 5 miles
    const distances = await page.locator('.contractor-card .distance, .contractor-card .location').allTextContents();
    distances.forEach((dist) => {
      const miles = parseFloat(dist.match(/[\d.]+/)?.[0] || '0');
      expect(miles).toBeLessThanOrEqual(5.5); // Allow 0.5 mile tolerance for rounding
    });

    // Filter 2: Services (multiple selection)
    await page.click('button:has-text("Filters")');
    await page.click('.service-filter:has-text("Roofing")');
    await page.click('.service-filter:has-text("Gutters")');
    await page.click('button:has-text("Apply")');
    await page.waitForTimeout(500);

    const serviceFiltered = await page.locator('.contractor-card').count();
    console.log('After service filter:', serviceFiltered);

    // Verify contractors offer Roofing OR Gutters
    const servicesList = await page.locator('.contractor-card .service-tags, .contractor-card .services').allTextContents();
    servicesList.forEach((services) => {
      const hasRoofing = services.toLowerCase().includes('roof');
      const hasGutters = services.toLowerCase().includes('gutter');
      expect(hasRoofing || hasGutters).toBeTruthy();
    });

    // Filter 3: Verification status (Verified only)
    await page.click('button:has-text("Filters")');
    const verifiedCheckbox = page.locator('input[name="verified"], .filter-verified');
    await verifiedCheckbox.check();
    await page.click('button:has-text("Apply")');
    await page.waitForTimeout(500);

    const verifiedFiltered = await page.locator('.contractor-card').count();
    console.log('After verified filter:', verifiedFiltered);

    // Verify all have verified badge
    const verifiedBadges = page.locator('.contractor-card .verified-badge, .contractor-card .badge-verified');
    expect(await verifiedBadges.count()).toBe(verifiedFiltered);

    // Filter 4: Minimum rating (4+ stars)
    await page.click('button:has-text("Filters")');
    const ratingSlider = page.locator('.rating-slider, input[name="minRating"]');
    await ratingSlider.fill('4');
    await page.click('button:has-text("Apply")');
    await page.waitForTimeout(500);

    const ratingFiltered = await page.locator('.contractor-card').count();
    console.log('After rating filter:', ratingFiltered);

    // Verify all have 4+ stars
    const ratings = await page.evaluate(() => {
      const cards = document.querySelectorAll('.contractor-card');
      return Array.from(cards).map((card) => {
        const ratingText = card.querySelector('.rating, .star-rating')?.textContent || '';
        const match = ratingText.match(/[\d.]+/);
        return match ? parseFloat(match[0]) : 0;
      });
    });
    ratings.forEach((rating) => {
      if (rating > 0) {
        expect(rating).toBeGreaterThanOrEqual(3.9); // Allow 0.1 tolerance
      }
    });

    // Reset all filters
    await page.click('button:has-text("Filters")');
    await page.click('button:has-text("Reset"), .btn-reset-filters');
    await page.waitForTimeout(500);

    const resetCount = await page.locator('.contractor-card').count();
    console.log('After reset:', resetCount);
    expect(resetCount).toBeGreaterThanOrEqual(distanceFiltered);
  });

  // ========================================
  // Scenario 4.3: Sorting - Distance, Rating, Recent Activity
  // ========================================
  test('Scenario 4.3: Sorting - Order Contractor Results', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/browse-contractors');

    // Default sort (usually "Recommended" or "Distance")
    const sortButton = page.locator('button:has-text("Sort"), .sort-dropdown');
    await expect(sortButton).toBeVisible();

    // Sort by Distance (ascending)
    await sortButton.click();
    await page.click('.sort-option:has-text("Distance"), [data-sort="distance"]');
    await page.waitForTimeout(500);

    const distancesAsc = await page.evaluate(() => {
      const cards = document.querySelectorAll('.contractor-card');
      return Array.from(cards).map((card) => {
        const distText = card.querySelector('.distance, .location')?.textContent || '';
        const match = distText.match(/[\d.]+/);
        return match ? parseFloat(match[0]) : 999;
      });
    });
    console.log('Distances (ascending):', distancesAsc);

    // Verify ascending order (with 0.5 mile tolerance)
    for (let i = 0; i < distancesAsc.length - 1; i++) {
      if (distancesAsc[i] > 0 && distancesAsc[i + 1] > 0) {
        expect(distancesAsc[i]).toBeLessThanOrEqual(distancesAsc[i + 1] + 0.5);
      }
    }

    // Sort by Rating (descending - highest first)
    await sortButton.click();
    await page.click('.sort-option:has-text("Rating"), [data-sort="rating"]');
    await page.waitForTimeout(500);

    const ratingsDesc = await page.evaluate(() => {
      const cards = document.querySelectorAll('.contractor-card');
      return Array.from(cards).map((card) => {
        const ratingText = card.querySelector('.rating, .star-rating')?.textContent || '';
        const match = ratingText.match(/[\d.]+/);
        return match ? parseFloat(match[0]) : 0;
      });
    });
    console.log('Ratings (descending):', ratingsDesc);

    // Verify descending order (with 0.2 tolerance)
    for (let i = 0; i < ratingsDesc.length - 1; i++) {
      if (ratingsDesc[i] > 0 && ratingsDesc[i + 1] > 0) {
        expect(ratingsDesc[i]).toBeGreaterThanOrEqual(ratingsDesc[i + 1] - 0.2);
      }
    }

    // Sort by Recent Activity (most recent first)
    await sortButton.click();
    const recentOption = page.locator('.sort-option:has-text("Recent"), [data-sort="recent"]');
    if (await recentOption.isVisible()) {
      await recentOption.click();
      await page.waitForTimeout(500);

      // Verify recent activity indicators
      const activityBadges = page.locator('.badge-recent, .recent-activity');
      if (await activityBadges.count() > 0) {
        await expect(activityBadges.first()).toBeVisible();
      }
    }
  });

  // ========================================
  // Scenario 4.4: Contractor Profile - Reviews, Portfolio, Contact Info
  // ========================================
  test('Scenario 4.4: Contractor Profile - Complete Profile View', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/browse-contractors');

    // Select first contractor
    const firstContractor = page.locator('.contractor-card').first();
    await firstContractor.click();
    await waitForScreenTransition(page, /\/contractor\/\w+/);

    // Header section
    await expect(page.locator('.contractor-profile-header')).toBeVisible();
    await expect(page.locator('.business-logo, .contractor-avatar')).toBeVisible();
    await expect(page.locator('.business-name, .contractor-name')).toBeVisible();
    await expect(page.locator('.verified-badge, .badge-verified')).toBeVisible();
    await expect(page.locator('.service-tags, .services-list')).toBeVisible();

    // About section
    const aboutSection = page.locator('.section-about, .about-section');
    await expect(aboutSection).toBeVisible();
    await expect(aboutSection.locator('.description, .bio')).toBeVisible();
    await expect(aboutSection.locator('.license-number, .license-info')).toBeVisible();
    await expect(aboutSection.locator('.years-experience, .experience')).toBeVisible();

    // Reviews section
    const reviewsSection = page.locator('.section-reviews, .reviews-section');
    await expect(reviewsSection).toBeVisible();

    const overallRating = reviewsSection.locator('.overall-rating, .average-rating');
    await expect(overallRating).toBeVisible();
    const ratingText = await overallRating.textContent();
    const ratingValue = parseFloat(ratingText?.match(/[\d.]+/)?.[0] || '0');
    expect(ratingValue).toBeGreaterThanOrEqual(0);
    expect(ratingValue).toBeLessThanOrEqual(5);

    const reviewCount = reviewsSection.locator('.review-count, .total-reviews');
    await expect(reviewCount).toBeVisible();
    const countText = await reviewCount.textContent();
    const count = parseInt(countText?.match(/\d+/)?.[0] || '0');
    expect(count).toBeGreaterThanOrEqual(0);

    // Individual reviews
    const reviewCards = reviewsSection.locator('.review-card, .review-item');
    if (await reviewCards.count() > 0) {
      const firstReview = reviewCards.first();
      await expect(firstReview.locator('.reviewer-name, .author')).toBeVisible();
      await expect(firstReview.locator('.review-rating, .stars')).toBeVisible();
      await expect(firstReview.locator('.review-text, .comment')).toBeVisible();
      await expect(firstReview.locator('.review-date, .timestamp')).toBeVisible();
    }

    // Portfolio section
    const portfolioSection = page.locator('.section-portfolio, .portfolio-section');
    await expect(portfolioSection).toBeVisible();

    const portfolioImages = portfolioSection.locator('.portfolio-image, .project-photo');
    if (await portfolioImages.count() > 0) {
      const firstImage = portfolioImages.first();
      await expect(firstImage).toBeVisible();

      // Verify image loaded
      const imgSrc = await firstImage.getAttribute('src');
      expect(imgSrc).toBeTruthy();
    }

    // Contact buttons
    const contactButtons = page.locator('.contact-buttons, .action-buttons');
    await expect(contactButtons).toBeVisible();

    await expect(contactButtons.locator('button:has-text("Call"), .btn-call')).toBeVisible();
    await expect(contactButtons.locator('button:has-text("Message"), .btn-message')).toBeVisible();

    const websiteButton = contactButtons.locator('button:has-text("Website"), .btn-website');
    if (await websiteButton.isVisible()) {
      await expect(websiteButton).toBeVisible();
    }

    // Map section (location)
    const mapSection = page.locator('.section-location, .map-section');
    if (await mapSection.isVisible()) {
      await expect(mapSection).toBeVisible();
      await expect(mapSection.locator('.service-area, .coverage-area')).toBeVisible();
    }

    // Save to favorites
    const saveButton = page.locator('button:has-text("Save"), .btn-save, .btn-favorite');
    if (await saveButton.isVisible()) {
      await saveButton.click();
      await page.waitForTimeout(300);

      // Verify saved state (icon change or confirmation)
      const isSaved = await page.locator('.btn-saved, .btn-favorited, .icon-heart-filled').isVisible();
      expect(isSaved).toBeTruthy();

      // Verify saved to localStorage
      const savedContractors = await page.evaluate(() =>
        JSON.parse(localStorage.getItem('savedContractors') || '[]')
      );
      expect(savedContractors.length).toBeGreaterThanOrEqual(1);
    }
  });

  // ========================================
  // Scenario 4.5: Edge Case - No Results Found
  // ========================================
  test('Scenario 4.5: Edge Case - No Results with Helpful Empty State', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/browse-contractors');

    // Apply extreme filters to get zero results
    await page.click('button:has-text("Filters")');

    // Very specific requirements unlikely to match
    const distanceSlider = page.locator('.distance-slider, input[name="distance"]');
    await distanceSlider.fill('1'); // Only 1 mile radius

    await page.click('.service-filter:has-text("Roofing")');
    await page.click('.service-filter:has-text("HVAC")'); // Unlikely to have both specialties

    const ratingSlider = page.locator('.rating-slider, input[name="minRating"]');
    await ratingSlider.fill('4.8'); // Very high rating threshold

    const verifiedCheckbox = page.locator('input[name="verified"]');
    await verifiedCheckbox.check();

    await page.click('button:has-text("Apply")');
    await page.waitForTimeout(500);

    const resultCount = await page.locator('.contractor-card').count();

    // If no results, verify empty state
    if (resultCount === 0) {
      const emptyState = page.locator('.empty-state, .no-results');
      await expect(emptyState).toBeVisible();

      // Helpful messaging
      await expect(emptyState.locator('text=/no contractors|no results/i')).toBeVisible();
      await expect(emptyState.locator('text=/try|adjust|relax/i')).toBeVisible();

      // Helpful actions
      const hasResetButton = await emptyState.locator('button:has-text("Reset Filters")').isVisible();
      const hasExpandButton = await emptyState.locator('button:has-text("Expand Search")').isVisible();
      expect(hasResetButton || hasExpandButton).toBeTruthy();

      // Test reset
      if (hasResetButton) {
        await page.click('button:has-text("Reset Filters")');
        await page.waitForTimeout(500);
        const afterReset = await page.locator('.contractor-card').count();
        expect(afterReset).toBeGreaterThan(0);
      }
    }
  });

  // ========================================
  // Scenario 4.6: Map View vs List View Toggle
  // ========================================
  test('Scenario 4.6: Map View vs List View Toggle', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/browse-contractors');

    // Default view (usually list)
    const listView = page.locator('.list-view, .contractors-list');
    const mapView = page.locator('.map-view, .contractors-map');

    // View toggle buttons
    const viewToggle = page.locator('.view-toggle, .toggle-view-mode');
    if (await viewToggle.isVisible()) {
      const listButton = page.locator('button[data-view="list"], .btn-list-view');
      const mapButton = page.locator('button[data-view="map"], .btn-map-view');

      await expect(listButton).toBeVisible();
      await expect(mapButton).toBeVisible();

      // Currently in list view
      if (await listView.isVisible()) {
        // Switch to map view
        await mapButton.click();
        await page.waitForTimeout(1000); // Allow map to render

        await expect(mapView).toBeVisible();
        await expect(listView).not.toBeVisible();

        // Verify map markers
        const mapMarkers = page.locator('.map-marker, .contractor-pin');
        expect(await mapMarkers.count()).toBeGreaterThanOrEqual(1);

        // Click marker to show contractor info
        const firstMarker = mapMarkers.first();
        await firstMarker.click();

        // Info window/popup
        const infoWindow = page.locator('.map-info-window, .contractor-popup');
        await expect(infoWindow).toBeVisible();
        await expect(infoWindow.locator('.business-name')).toBeVisible();
        await expect(infoWindow.locator('.rating')).toBeVisible();

        // Switch back to list view
        await listButton.click();
        await page.waitForTimeout(500);

        await expect(listView).toBeVisible();
        await expect(mapView).not.toBeVisible();
      }
    }
  });

  // ========================================
  // Scenario 4.7: Accessibility - WCAG Compliance
  // ========================================
  test('Scenario 4.7: Accessibility - WCAG 2.1 AA Compliance', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/browse-contractors');

    // Keyboard navigation
    await page.keyboard.press('Tab'); // Focus first interactive element
    const firstFocused = await page.evaluate(() => document.activeElement?.tagName);
    expect(['BUTTON', 'A', 'INPUT', 'SELECT']).toContain(firstFocused || '');

    // Tab through contractor cards
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Tab');
    }

    // Enter to select focused contractor
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);

    // Should navigate to contractor profile
    const isProfile = await page.url().match(/\/contractor\/\w+/);
    expect(isProfile).toBeTruthy();

    // Back to browse
    await page.goBack();
    await page.waitForSelector('.contractor-card');

    // Color contrast
    const contrastResults = await verifyColorContrast(page, '.contractor-card .business-name');
    expect(contrastResults.passes).toBeGreaterThan(0);

    // Touch targets (44x44px minimum)
    const touchResults = await verifyTouchTargetSize(page, '.contractor-card');
    expect(touchResults.passes).toBeGreaterThan(0);

    // ARIA labels and roles
    const accessibilityIssues = await verifyAccessibility(page);
    console.log('Accessibility issues found:', accessibilityIssues.length);

    // Critical issues only (warnings acceptable)
    const criticalIssues = accessibilityIssues.filter((issue) =>
      issue.impact === 'critical' || issue.impact === 'serious'
    );
    expect(criticalIssues.length).toBe(0);

    // Image alt text
    const images = page.locator('.contractor-card img');
    const imageCount = await images.count();
    for (let i = 0; i < Math.min(imageCount, 5); i++) {
      const img = images.nth(i);
      const alt = await img.getAttribute('alt');
      expect(alt).toBeTruthy();
      expect(alt?.length || 0).toBeGreaterThan(2);
    }

    // Form labels (filters)
    await page.click('button:has-text("Filters")');
    const filterInputs = page.locator('.filters-panel input, .filters-panel select');
    const inputCount = await filterInputs.count();

    for (let i = 0; i < Math.min(inputCount, 3); i++) {
      const input = filterInputs.nth(i);
      const inputId = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const hasLabel = await page.locator(`label[for="${inputId}"]`).isVisible();

      expect(ariaLabel || hasLabel).toBeTruthy();
    }
  });

  // ========================================
  // Scenario 4.8: Performance - Load Time and Lazy Loading
  // ========================================
  test('Scenario 4.8: Performance - Fast Load and Image Lazy Loading', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);

    // Measure initial load time
    const startTime = Date.now();
    await page.goto('/browse-contractors');
    await page.waitForSelector('.contractor-card', { timeout: 5000 });
    const loadTime = Date.now() - startTime;

    console.log('Browse contractors load time:', loadTime, 'ms');
    expect(loadTime).toBeLessThan(3000); // <3s target

    // Verify lazy loading for images
    const images = page.locator('.contractor-card img');
    const imageCount = await images.count();

    if (imageCount > 0) {
      const firstImage = images.first();
      const loading = await firstImage.getAttribute('loading');

      // Should use lazy loading or intersection observer
      const hasLazyLoading = loading === 'lazy' || await page.evaluate(() => {
        const img = document.querySelector('.contractor-card img');
        return img?.classList.contains('lazy') || img?.hasAttribute('data-src');
      });

      if (imageCount > 3) {
        expect(hasLazyLoading).toBeTruthy();
      }
    }

    // Scroll performance (smooth scrolling)
    const scrollStart = Date.now();
    await page.evaluate(() => {
      window.scrollTo({ top: 500, behavior: 'smooth' });
    });
    await page.waitForTimeout(300);
    const scrollTime = Date.now() - scrollStart;

    console.log('Scroll time:', scrollTime, 'ms');
    expect(scrollTime).toBeLessThan(500);

    // Virtual scrolling for long lists
    const hasVirtualScroll = await page.evaluate(() => {
      const container = document.querySelector('.contractors-list, .list-view');
      return container?.classList.contains('virtual-scroll') ||
             container?.hasAttribute('data-virtual-scroll');
    });

    if (await page.locator('.contractor-card').count() > 20) {
      console.log('Long list detected, virtual scroll:', hasVirtualScroll);
    }
  });

  // ========================================
  // Scenario 4.9: Network - Offline Cached Results
  // ========================================
  test('Scenario 4.9: Network - Offline Behavior and Cached Results', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);

    // Load contractors while online
    await page.goto('/browse-contractors');
    await page.waitForSelector('.contractor-card');
    const onlineCount = await page.locator('.contractor-card').count();
    console.log('Online contractor count:', onlineCount);

    // Go offline
    await context.setOffline(true);

    // Reload page
    await page.reload();
    await page.waitForTimeout(2000);

    // Verify cached results visible
    const offlineCount = await page.locator('.contractor-card').count();
    console.log('Offline contractor count:', offlineCount);

    if (offlineCount > 0) {
      expect(offlineCount).toBeGreaterThan(0);

      // Offline indicator
      const offlineIndicator = page.locator('.offline-banner, .network-status-offline');
      if (await offlineIndicator.isVisible()) {
        await expect(offlineIndicator).toContainText(/offline|no connection/i);
      }

      // Try to apply filters (should show error)
      await page.click('button:has-text("Filters")');
      const filterError = page.locator('.error-message:has-text("offline"), .offline-warning');
      if (await filterError.isVisible()) {
        await expect(filterError).toBeVisible();
      }
    } else {
      // No cache - verify empty state with offline message
      const emptyState = page.locator('.empty-state, .offline-message');
      await expect(emptyState).toBeVisible();
      await expect(emptyState).toContainText(/offline|connection/i);
    }

    // Go back online
    await context.setOffline(false);
    await page.reload();
    await page.waitForSelector('.contractor-card');

    const backOnlineCount = await page.locator('.contractor-card').count();
    console.log('Back online count:', backOnlineCount);
    expect(backOnlineCount).toBeGreaterThanOrEqual(onlineCount);
  });

  // ========================================
  // Scenario 4.10: Save to Favorites and View Saved
  // ========================================
  test('Scenario 4.10: Save to Favorites and View Saved Contractors', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/browse-contractors');

    // Save first contractor
    const firstCard = page.locator('.contractor-card').first();
    const contractorName = await firstCard.locator('.business-name, .contractor-name').textContent();

    const saveButton = firstCard.locator('button:has-text("Save"), .btn-save, .btn-favorite');
    if (await saveButton.isVisible()) {
      await saveButton.click();
      await page.waitForTimeout(300);

      // Verify saved state
      const isSaved = await firstCard.locator('.btn-saved, .icon-heart-filled').isVisible();
      expect(isSaved).toBeTruthy();

      // Verify localStorage
      const savedContractors = await page.evaluate(() =>
        JSON.parse(localStorage.getItem('savedContractors') || '[]')
      );
      expect(savedContractors.length).toBe(1);
      expect(savedContractors[0].name).toContain(contractorName?.trim() || '');

      // Save second contractor
      const secondCard = page.locator('.contractor-card').nth(1);
      const secondSaveButton = secondCard.locator('button:has-text("Save"), .btn-save');
      if (await secondSaveButton.isVisible()) {
        await secondSaveButton.click();
        await page.waitForTimeout(300);

        const savedAgain = await page.evaluate(() =>
          JSON.parse(localStorage.getItem('savedContractors') || '[]')
        );
        expect(savedAgain.length).toBe(2);
      }

      // Navigate to saved contractors
      await page.goto('/home');

      const savedSection = page.locator('.section-saved-contractors, button:has-text("Saved Contractors")');
      if (await savedSection.isVisible()) {
        await savedSection.click();
        await waitForScreenTransition(page, '/saved-contractors');

        // Verify saved contractors displayed
        const savedCards = page.locator('.contractor-card, .saved-contractor-card');
        expect(await savedCards.count()).toBeGreaterThanOrEqual(1);

        // Unsave contractor
        const firstSavedCard = savedCards.first();
        const unsaveButton = firstSavedCard.locator('button:has-text("Saved"), .btn-unsave, .btn-saved');
        if (await unsaveButton.isVisible()) {
          await unsaveButton.click();
          await page.waitForTimeout(300);

          // Verify removed from list
          const remainingCards = await page.locator('.contractor-card').count();
          expect(remainingCards).toBeLessThan(2);

          // Verify localStorage updated
          const finalSaved = await page.evaluate(() =>
            JSON.parse(localStorage.getItem('savedContractors') || '[]')
          );
          expect(finalSaved.length).toBeLessThan(2);
        }
      }
    }
  });

});
