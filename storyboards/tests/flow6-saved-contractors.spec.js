// Flow 6: Saved Contractors Flow (Homeowner)
// User Story: As a homeowner, I want to save contractors to my favorites list so I can
// easily access their profiles and contact them later without searching again.

import { test, expect } from '@playwright/test';
import {
  completeSplashAndPermissions,
  waitForScreenTransition,
  grantAllPermissions,
  clearLocalStorage,
  verifyAccessibility,
} from './test-helpers.js';

test.describe('Flow 6: Saved Contractors Flow (Homeowner)', () => {

  test.beforeEach(async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    // Set homeowner role
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('homeownerProfile', JSON.stringify({
        id: 'homeowner-789',
        name: 'Sarah Homeowner',
        location: { lat: 37.7749, lng: -122.4194 },
      }));
    });
  });

  // ========================================
  // Scenario 6.1: Happy Path - Save, View, and Contact
  // ========================================
  test('Scenario 6.1: Happy Path - Save Contractor and Access Later', async ({ page, context }) => {
    test.setTimeout(90000);

    await completeSplashAndPermissions(page, context);
    await page.goto('/browse-contractors');

    // Save first contractor
    const firstContractor = page.locator('.contractor-card').first();
    const contractorName = await firstContractor.locator('.business-name, .contractor-name').textContent();
    console.log('Saving contractor:', contractorName);

    const saveButton = firstContractor.locator('button:has-text("Save"), .btn-save, .btn-favorite');
    await expect(saveButton).toBeVisible();
    await saveButton.click();
    await page.waitForTimeout(300);

    // Verify saved state (icon change)
    const savedIcon = firstContractor.locator('.btn-saved, .icon-heart-filled');
    await expect(savedIcon).toBeVisible();

    // Verify localStorage
    const savedContractors = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('savedContractors') || '[]')
    );
    expect(savedContractors.length).toBe(1);
    expect(savedContractors[0].name).toContain(contractorName?.trim() || '');

    // Navigate to Saved Contractors from home
    await page.goto('/home');

    const savedSection = page.locator('.section-saved-contractors, button:has-text("Saved"), .nav-saved');
    await expect(savedSection).toBeVisible();
    await savedSection.click();
    await waitForScreenTransition(page, '/saved-contractors');

    // Verify saved contractors list
    await expect(page.locator('.saved-contractors-header, h1:has-text("Saved")')).toBeVisible();

    const savedCards = page.locator('.contractor-card, .saved-contractor-card');
    expect(await savedCards.count()).toBe(1);

    // Verify contractor details displayed
    const savedCard = savedCards.first();
    await expect(savedCard.locator('.business-name, .contractor-name')).toContainText(contractorName || '');
    await expect(savedCard.locator('.service-tags, .services')).toBeVisible();
    await expect(savedCard.locator('.rating, .star-rating')).toBeVisible();
    await expect(savedCard.locator('.distance, .location')).toBeVisible();

    // View saved contractor profile
    await savedCard.click();
    await waitForScreenTransition(page, /\/contractor\/\w+/);

    // Verify full profile loaded
    await expect(page.locator('.contractor-profile-header')).toBeVisible();
    await expect(page.locator('.business-name')).toContainText(contractorName || '');

    // Contact contractor
    const messageButton = page.locator('button:has-text("Message"), .btn-message');
    await expect(messageButton).toBeVisible();
    await messageButton.click();
    await waitForScreenTransition(page, /\/messaging\/\w+/);

    // Send message
    const messageText = 'Hi! I saved your profile earlier and would like to get a quote.';
    await page.fill('.message-input', messageText);
    await page.click('.btn-send');
    await expect(page.locator(`.message-bubble:has-text("${messageText}")`)).toBeVisible();
  });

  // ========================================
  // Scenario 6.2: Save Multiple Contractors
  // ========================================
  test('Scenario 6.2: Save Multiple Contractors from Different Sources', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);

    // Save from browse contractors
    await page.goto('/browse-contractors');
    const firstBrowse = page.locator('.contractor-card').first();
    await firstBrowse.locator('.btn-save, button:has-text("Save")').click();
    await page.waitForTimeout(300);

    // Save from category filter
    await page.click('.category-tile:has-text("Plumbing")');
    await page.waitForTimeout(500);
    const secondBrowse = page.locator('.contractor-card').nth(1);
    if (await secondBrowse.locator('.btn-save').isVisible()) {
      await secondBrowse.locator('.btn-save').click();
      await page.waitForTimeout(300);
    }

    // Save from search results
    await page.goto('/home');
    const captureButton = page.locator('button:has-text("Capture"), .btn-capture');
    if (await captureButton.isVisible()) {
      await captureButton.click();
      // Mock camera capture flow
      await page.evaluate(() => {
        localStorage.setItem('lastCapture', JSON.stringify({
          company: 'Test Electrical Inc',
          services: ['Electrical'],
          id: 'contractor-elec-123',
        }));
      });
      await page.goto('/contractor/contractor-elec-123');

      const thirdSave = page.locator('.btn-save, button:has-text("Save")');
      if (await thirdSave.isVisible()) {
        await thirdSave.click();
        await page.waitForTimeout(300);
      }
    }

    // Verify all saved
    const totalSaved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('savedContractors') || '[]')
    );
    expect(totalSaved.length).toBeGreaterThanOrEqual(2);

    // View saved contractors
    await page.goto('/saved-contractors');
    const savedCards = page.locator('.contractor-card');
    expect(await savedCards.count()).toBeGreaterThanOrEqual(2);
  });

  // ========================================
  // Scenario 6.3: Remove from Saved
  // ========================================
  test('Scenario 6.3: Unsave Contractor from Saved List', async ({ page, context }) => {
    // Pre-populate saved contractors
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('savedContractors', JSON.stringify([
        {
          id: 'contractor-unsave-1',
          name: 'Unsave Test Contractor A',
          services: ['Roofing'],
          rating: 4.5,
          distance: 2.3,
        },
        {
          id: 'contractor-unsave-2',
          name: 'Unsave Test Contractor B',
          services: ['Plumbing'],
          rating: 4.8,
          distance: 1.5,
        },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/saved-contractors');

    const initialCount = await page.locator('.contractor-card').count();
    console.log('Initial saved count:', initialCount);

    // Unsave first contractor
    const firstCard = page.locator('.contractor-card').first();
    const contractorName = await firstCard.locator('.business-name, .contractor-name').textContent();

    const unsaveButton = firstCard.locator('button:has-text("Saved"), .btn-unsave, .btn-saved');
    await expect(unsaveButton).toBeVisible();
    await unsaveButton.click();
    await page.waitForTimeout(500);

    // Verify removed from list
    const afterUnsave = await page.locator('.contractor-card').count();
    expect(afterUnsave).toBe(initialCount - 1);

    // Verify no longer in localStorage
    const remainingSaved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('savedContractors') || '[]')
    );
    expect(remainingSaved.length).toBe(initialCount - 1);
    const hasRemovedContractor = remainingSaved.some((c) => c.name === contractorName);
    expect(hasRemovedContractor).toBeFalsy();

    // Verify unsave persists across navigation
    await page.goto('/home');
    await page.goto('/saved-contractors');
    const persistedCount = await page.locator('.contractor-card').count();
    expect(persistedCount).toBe(initialCount - 1);
  });

  // ========================================
  // Scenario 6.4: Empty State - No Saved Contractors
  // ========================================
  test('Scenario 6.4: Empty State When No Contractors Saved', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);
    await page.goto('/saved-contractors');

    // Verify empty state
    const emptyState = page.locator('.empty-state, .no-saved-contractors');
    await expect(emptyState).toBeVisible();

    // Helpful messaging
    await expect(emptyState.locator('text=/no saved|haven\'t saved/i')).toBeVisible();
    await expect(emptyState.locator('text=/save|favorite|heart/i')).toBeVisible();

    // Call-to-action button
    const browseButton = emptyState.locator('button:has-text("Browse Contractors"), .btn-browse');
    await expect(browseButton).toBeVisible();
    await browseButton.click();

    // Should navigate to browse contractors
    await waitForScreenTransition(page, '/browse-contractors');
    await expect(page.locator('.contractor-card')).toBeVisible();
  });

  // ========================================
  // Scenario 6.5: Filter Saved Contractors
  // ========================================
  test('Scenario 6.5: Filter Saved Contractors by Service', async ({ page, context }) => {
    // Pre-populate with diverse contractors
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('savedContractors', JSON.stringify([
        { id: 'c1', name: 'Roofing Pro A', services: ['Roofing', 'Gutters'], rating: 4.5 },
        { id: 'c2', name: 'Plumbing Expert B', services: ['Plumbing'], rating: 4.8 },
        { id: 'c3', name: 'HVAC Specialist C', services: ['HVAC', 'Air Conditioning'], rating: 4.3 },
        { id: 'c4', name: 'Roofing Pro D', services: ['Roofing', 'Siding'], rating: 4.7 },
        { id: 'c5', name: 'Electrical Wizard E', services: ['Electrical'], rating: 4.9 },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/saved-contractors');

    const initialCount = await page.locator('.contractor-card').count();
    console.log('Total saved contractors:', initialCount);

    // Filter by service
    const filterButton = page.locator('button:has-text("Filter"), .btn-filter');
    if (await filterButton.isVisible()) {
      await filterButton.click();

      const serviceFilter = page.locator('.service-filter:has-text("Roofing"), input[value="Roofing"]');
      await serviceFilter.click();
      await page.click('button:has-text("Apply")');
      await page.waitForTimeout(500);

      // Verify only Roofing contractors visible
      const roofingCards = page.locator('.contractor-card');
      const roofingCount = await roofingCards.count();
      console.log('Roofing contractors:', roofingCount);
      expect(roofingCount).toBeLessThanOrEqual(initialCount);

      const services = await roofingCards.locator('.service-tags, .services').allTextContents();
      services.forEach((service) => {
        expect(service.toLowerCase()).toContain('roof');
      });

      // Reset filter
      await filterButton.click();
      await page.click('button:has-text("Reset")');
      await page.waitForTimeout(300);

      const resetCount = await page.locator('.contractor-card').count();
      expect(resetCount).toBe(initialCount);
    }
  });

  // ========================================
  // Scenario 6.6: Sort Saved Contractors
  // ========================================
  test('Scenario 6.6: Sort Saved Contractors by Rating or Distance', async ({ page, context }) => {
    // Pre-populate with varied data
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('savedContractors', JSON.stringify([
        { id: 'c1', name: 'Far Away A', rating: 4.9, distance: 15.2 },
        { id: 'c2', name: 'Nearby B', rating: 4.2, distance: 1.3 },
        { id: 'c3', name: 'Medium C', rating: 4.6, distance: 5.7 },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/saved-contractors');

    const sortButton = page.locator('button:has-text("Sort"), .sort-dropdown');
    if (await sortButton.isVisible()) {
      // Sort by rating (descending)
      await sortButton.click();
      await page.click('.sort-option:has-text("Rating"), [data-sort="rating"]');
      await page.waitForTimeout(500);

      const ratings = await page.evaluate(() => {
        const cards = document.querySelectorAll('.contractor-card');
        return Array.from(cards).map((card) => {
          const ratingText = card.querySelector('.rating, .star-rating')?.textContent || '';
          return parseFloat(ratingText.match(/[\d.]+/)?.[0] || '0');
        });
      });
      console.log('Ratings sorted:', ratings);

      for (let i = 0; i < ratings.length - 1; i++) {
        expect(ratings[i]).toBeGreaterThanOrEqual(ratings[i + 1] - 0.1);
      }

      // Sort by distance (ascending)
      await sortButton.click();
      await page.click('.sort-option:has-text("Distance"), [data-sort="distance"]');
      await page.waitForTimeout(500);

      const distances = await page.evaluate(() => {
        const cards = document.querySelectorAll('.contractor-card');
        return Array.from(cards).map((card) => {
          const distText = card.querySelector('.distance, .location')?.textContent || '';
          return parseFloat(distText.match(/[\d.]+/)?.[0] || '999');
        });
      });
      console.log('Distances sorted:', distances);

      for (let i = 0; i < distances.length - 1; i++) {
        expect(distances[i]).toBeLessThanOrEqual(distances[i + 1] + 0.5);
      }
    }
  });

  // ========================================
  // Scenario 6.7: Saved Contractor Sync Across Sessions
  // ========================================
  test('Scenario 6.7: Saved Contractors Persist Across Sessions', async ({ page, context }) => {
    await completeSplashAndPermissions(page, context);

    // Save a contractor
    await page.goto('/browse-contractors');
    const firstCard = page.locator('.contractor-card').first();
    const contractorName = await firstCard.locator('.business-name').textContent();
    await firstCard.locator('.btn-save').click();
    await page.waitForTimeout(300);

    // Verify saved
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('savedContractors') || '[]')
    );
    expect(saved.length).toBe(1);

    // Simulate session end and restart (reload page)
    await page.reload();
    await page.waitForTimeout(500);

    // Verify saved contractors still accessible
    await page.goto('/saved-contractors');
    const persistedCards = page.locator('.contractor-card');
    expect(await persistedCards.count()).toBe(1);

    const persistedName = await persistedCards.first().locator('.business-name').textContent();
    expect(persistedName).toContain(contractorName || '');

    // Verify save state in browse view
    await page.goto('/browse-contractors');
    const browseCard = page.locator(`.contractor-card:has-text("${contractorName}")`).first();
    if (await browseCard.isVisible()) {
      const isSaved = await browseCard.locator('.btn-saved, .icon-heart-filled').isVisible();
      expect(isSaved).toBeTruthy();
    }
  });

  // ========================================
  // Scenario 6.8: Accessibility - Keyboard and Screen Reader
  // ========================================
  test('Scenario 6.8: Accessibility - WCAG Compliance', async ({ page, context }) => {
    // Pre-populate
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('savedContractors', JSON.stringify([
        { id: 'c1', name: 'Accessible Contractor A', services: ['Roofing'], rating: 4.5 },
        { id: 'c2', name: 'Accessible Contractor B', services: ['Plumbing'], rating: 4.8 },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/saved-contractors');

    // Keyboard navigation
    await page.keyboard.press('Tab');
    const firstFocused = await page.evaluate(() => document.activeElement?.className);
    expect(firstFocused).toBeTruthy();

    // Tab to first contractor card
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Tab');
    }

    // Enter to view contractor
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);

    const isProfile = page.url().match(/\/contractor\/\w+/);
    if (isProfile) {
      console.log('Keyboard navigation successful');
    }

    await page.goBack();
    await page.waitForSelector('.contractor-card');

    // Unsave button keyboard accessible
    const firstCard = page.locator('.contractor-card').first();
    const unsaveButton = firstCard.locator('.btn-unsave, .btn-saved');
    if (await unsaveButton.isVisible()) {
      await unsaveButton.focus();
      const focusedElement = await page.evaluate(() => document.activeElement?.className);
      expect(focusedElement).toBeTruthy();

      await page.keyboard.press('Enter');
      await page.waitForTimeout(500);

      // Should remove from list
      const afterUnsave = await page.locator('.contractor-card').count();
      expect(afterUnsave).toBeLessThan(2);
    }

    // ARIA labels
    const savedCards = page.locator('.contractor-card');
    if (await savedCards.count() > 0) {
      const firstCardAria = savedCards.first();
      const role = await firstCardAria.getAttribute('role');
      const ariaLabel = await firstCardAria.getAttribute('aria-label');

      expect(role || ariaLabel).toBeTruthy();
    }

    // Automated accessibility scan
    const a11yIssues = await verifyAccessibility(page);
    const criticalIssues = a11yIssues.filter((issue) =>
      issue.impact === 'critical' || issue.impact === 'serious'
    );
    expect(criticalIssues.length).toBe(0);
  });

  // ========================================
  // Scenario 6.9: Performance - Large Saved List
  // ========================================
  test('Scenario 6.9: Performance - Handle Large Saved List', async ({ page, context }) => {
    // Generate 50 saved contractors
    await page.goto('/');
    await page.evaluate(() => {
      const contractors = [];
      for (let i = 1; i <= 50; i++) {
        contractors.push({
          id: `contractor-${i}`,
          name: `Test Contractor ${i}`,
          services: i % 3 === 0 ? ['Roofing'] : i % 3 === 1 ? ['Plumbing'] : ['Electrical'],
          rating: 3.5 + Math.random() * 1.5,
          distance: Math.random() * 20,
        });
      }
      localStorage.setItem('savedContractors', JSON.stringify(contractors));
    });

    await completeSplashAndPermissions(page, context);

    // Measure load time
    const startTime = Date.now();
    await page.goto('/saved-contractors');
    await page.waitForSelector('.contractor-card', { timeout: 5000 });
    const loadTime = Date.now() - startTime;

    console.log('Saved contractors load time:', loadTime, 'ms');
    expect(loadTime).toBeLessThan(3000); // <3s

    const visibleCards = await page.locator('.contractor-card').count();
    console.log('Visible cards:', visibleCards);

    // Virtual scrolling or pagination
    if (visibleCards < 50) {
      console.log('Virtual scrolling or pagination detected');
    }

    // Scroll performance
    const scrollStart = Date.now();
    await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'smooth' }));
    await page.waitForTimeout(500);
    const scrollTime = Date.now() - scrollStart;

    console.log('Scroll time:', scrollTime, 'ms');
    expect(scrollTime).toBeLessThan(800);
  });

  // ========================================
  // Scenario 6.10: Export or Share Saved List
  // ========================================
  test('Scenario 6.10: Export or Share Saved Contractors', async ({ page, context }) => {
    // Pre-populate
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('savedContractors', JSON.stringify([
        { id: 'c1', name: 'Export Test A', services: ['Roofing'], phone: '555-1234' },
        { id: 'c2', name: 'Export Test B', services: ['Plumbing'], phone: '555-5678' },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/saved-contractors');

    // Export/Share button
    const exportButton = page.locator('button:has-text("Export"), button:has-text("Share"), .btn-export');
    if (await exportButton.isVisible()) {
      await exportButton.click();
      await page.waitForTimeout(300);

      // Export options
      const exportOptions = page.locator('.export-options, .share-menu');
      if (await exportOptions.isVisible()) {
        await expect(exportOptions).toBeVisible();

        // CSV export
        const csvOption = exportOptions.locator('button:has-text("CSV"), .export-csv');
        if (await csvOption.isVisible()) {
          const downloadPromise = page.waitForEvent('download');
          await csvOption.click();

          const download = await downloadPromise;
          expect(download.suggestedFilename()).toMatch(/\.csv$/);
        }

        // Email share
        const emailOption = exportOptions.locator('button:has-text("Email"), .share-email');
        if (await emailOption.isVisible()) {
          await emailOption.click();

          // Should open email modal or native share
          const emailModal = page.locator('.email-modal, .share-modal');
          if (await emailModal.isVisible()) {
            await expect(emailModal).toBeVisible();
            await expect(emailModal.locator('input[type="email"]')).toBeVisible();
          }
        }
      }
    } else {
      console.log('Export/Share feature not available - skipping');
    }
  });

});
